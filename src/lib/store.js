import api, { setToken } from './api'

const EMPTY = {
  ready: false,
  siteId: '',
  sites: [],
  live: null,
  history: { flow24h: [], level24h: [], table24h: [], daily: [], monthly: [] },
  events: [],
  buffer: [],
}

const hydrateLive = (l) => ({
  ...l,
  runningSince: new Date(l.runningSince),
  lastUpdated: new Date(l.lastUpdated),
})

const hydrateEvent = (e) => ({
  id: e.id,
  sev: e.severity,
  title: e.title,
  detail: e.detail,
  ack: !!e.ack,
  time: new Date(e.created_at),
})

class Store {
  subscribe = (fn) => {
    this.listeners.add(fn)
    return () => this.listeners.delete(fn)
  }

  getSnapshot = () => this.snapshot

  constructor() {
    this.listeners = new Set()
    this.snapshot = { ...EMPTY }
    this.state = { ...EMPTY }
    this.timer = null
    this.tickN = 0
    this.retrying = false
  }

  start(token) {
    setToken(token)
    if (this.timer) return
    this.bootstrap().catch((e) => console.error('bootstrap failed:', e))
    this.timer = setInterval(() => this.poll(), 2000)
  }

  stop() {
    if (this.timer) clearInterval(this.timer)
    this.timer = null
    this.tickN = 0
    setToken(null)
    this.state = { ...EMPTY }
    this.emit()
  }

  async bootstrap() {
    const { sites } = await api.sites()
    this.state.sites = sites
    this.state.siteId = sites[0]?.id || ''
    if (this.state.siteId) await this.refreshAll()
  }

  async refreshAll() {
    const id = this.state.siteId
    const [l, h, e] = await Promise.all([
      api.live(id),
      api.history(id),
      api.events(id).catch(() => ({ events: [] })),
    ])
    this.state.live = hydrateLive(l.live)
    this.state.buffer = l.buffer
    this.state.history = h.history
    this.state.events = e.events.map(hydrateEvent)
    this.state.ready = true
    this.emit()
  }

  async poll() {
    if (!this.state.siteId || !this.state.ready) {
      if (this.retrying) return
      this.retrying = true
      try {
        if (this.state.siteId) await this.refreshAll()
        else await this.bootstrap()
      } catch {
        /* keep retrying on next tick */
      }
      this.retrying = false
      return
    }
    const id = this.state.siteId
    this.tickN += 1
    try {
      const { live, buffer } = await api.live(id)
      this.state.live = hydrateLive(live)
      this.state.buffer = buffer
      if (this.tickN % 5 === 0) {
        const { events } = await api.events(id)
        this.state.events = events.map(hydrateEvent)
      }
      if (this.tickN % 30 === 0) {
        const { history } = await api.history(id)
        this.state.history = history
      }
      this.emit()
    } catch (err) {
      if (err.status === 401) return
      if (this.state.live) {
        this.state.live = { ...this.state.live, online: false }
        this.emit()
      }
    }
  }

  async reloadSites() {
    const { sites } = await api.sites()
    this.state.sites = sites
    if (sites.some((s) => s.id === this.state.siteId)) {
      this.emit()
    } else {
      this.state.siteId = sites[0]?.id || ''
      this.state.ready = false
      this.emit()
      if (this.state.siteId) await this.refreshAll()
    }
  }

  setSite(id) {
    if (id === this.state.siteId) return
    if (!this.state.sites.some((s) => s.id === id)) return
    this.state.siteId = id
    this.state.ready = false
    this.emit()
    this.refreshAll().catch((e) => console.error(e))
  }

  async refreshEvents() {
    const { events } = await api.events(this.state.siteId)
    this.state.events = events.map(hydrateEvent)
    this.emit()
  }

  startPump() {
    api
      .pumpStart(this.state.siteId)
      .then((r) => {
        this.state.live = hydrateLive(r.live)
        this.emit()
        this.refreshEvents()
      })
      .catch((e) => console.error('startPump:', e.message))
  }

  stopPump() {
    api
      .pumpStop(this.state.siteId)
      .then((r) => {
        this.state.live = hydrateLive(r.live)
        this.emit()
        this.refreshEvents()
      })
      .catch((e) => console.error('stopPump:', e.message))
  }

  setMode(mode) {
    api
      .setMode(this.state.siteId, mode)
      .then((r) => {
        this.state.live = hydrateLive(r.live)
        this.emit()
        this.refreshEvents()
      })
      .catch((e) => console.error('setMode:', e.message))
  }

  ackEvent(id) {
    this.state.events = this.state.events.map((e) => (e.id === id ? { ...e, ack: true } : e))
    this.emit()
    api.ackEvent(this.state.siteId, id).catch(() => this.refreshEvents())
  }

  ackAll() {
    this.state.events = this.state.events.map((e) => ({ ...e, ack: true }))
    this.emit()
    api.ackAll(this.state.siteId).catch(() => this.refreshEvents())
  }

  emit() {
    this.snapshot = { ...this.state }
    this.listeners.forEach((fn) => fn())
  }
}

export const store = new Store()
export default store
