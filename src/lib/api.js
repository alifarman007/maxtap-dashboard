const BASE = ''

let token = null
export const setToken = (t) => {
  token = t
}

async function request(path, { method = 'GET', body } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`)
    err.status = res.status
    err.code = data.code
    err.data = data
    throw err
  }
  return data
}

const qs = (params) =>
  new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== '' && v != null)
  ).toString()

export const api = {
  // ---- auth ----
  login: (email, password) =>
    request('/api/auth/login', { method: 'POST', body: { email, password } }),
  setPassword: (email, password) =>
    request('/api/auth/set-password', { method: 'POST', body: { email, password } }),
  me: () => request('/api/auth/me'),
  changePassword: (current, next) =>
    request('/api/auth/change-password', { method: 'POST', body: { current, next } }),

  // ---- sites ----
  sites: () => request('/api/sites'),
  siteMap: () => request('/api/sites/map'),
  createSite: (body) => request('/api/sites', { method: 'POST', body }),
  updateSite: (id, body) => request(`/api/sites/${id}`, { method: 'PUT', body }),
  deleteSite: (id) => request(`/api/sites/${id}`, { method: 'DELETE' }),
  siteDevices: (id) => request(`/api/sites/${id}/devices`),
  addSiteDevice: (id, body) => request(`/api/sites/${id}/devices`, { method: 'POST', body }),
  updateSiteDevice: (id, devId, body) =>
    request(`/api/sites/${id}/devices/${devId}`, { method: 'PUT', body }),
  deleteSiteDevice: (id, devId) =>
    request(`/api/sites/${id}/devices/${devId}`, { method: 'DELETE' }),

  // ---- telemetry ----
  live: (id) => request(`/api/sites/${id}/live`),
  history: (id) => request(`/api/sites/${id}/history`),
  pumpStart: (id) => request(`/api/sites/${id}/pump/start`, { method: 'POST' }),
  pumpStop: (id) => request(`/api/sites/${id}/pump/stop`, { method: 'POST' }),
  setMode: (id, mode) => request(`/api/sites/${id}/mode`, { method: 'POST', body: { mode } }),
  getSettings: (id) => request(`/api/sites/${id}/settings`),
  saveSettings: (id, body) => request(`/api/sites/${id}/settings`, { method: 'PUT', body }),
  events: (id) => request(`/api/sites/${id}/events?limit=100`),
  ackEvent: (id, evId) => request(`/api/sites/${id}/events/${evId}/ack`, { method: 'POST' }),
  ackAll: (id) => request(`/api/sites/${id}/events/ack-all`, { method: 'POST' }),

  // ---- meters ----
  energyMeterLatest: (id) => request(`/api/energy-meters/${encodeURIComponent(id)}/latest`),
  waterMeterLatest: (id) => request(`/api/water-meters/${encodeURIComponent(id)}/latest`),
  energyDevices: () => request('/api/energy-meters'),

  paramLog: (p) => {
    const q = qs(p)
    return request(`/api/parameter-log${q ? `?${q}` : ''}`)
  },
  deleteParamLog: (id) => request(`/api/parameter-log/${id}`, { method: 'DELETE' }),
  deleteParamLogMany: (ids) =>
    request('/api/parameter-log/delete', { method: 'POST', body: { ids } }),
  deleteParamLogAll: (p) => {
    const q = qs(p)
    return request(`/api/parameter-log${q ? `?${q}` : ''}`, { method: 'DELETE' })
  },

  // ---- hydrosense (water table) ----
  hydroDevices: () => request('/api/hydrosense'),
  hydroLog: (p) => {
    const q = qs(p)
    return request(`/api/hydrosense/readings${q ? `?${q}` : ''}`)
  },

  // ---- NB-IoT / CoAP meters ----
  coapDevices: () => request('/api/coap-meters'),
  coapLog: (p) => {
    const q = qs(p)
    return request(`/api/coap-meters/readings${q ? `?${q}` : ''}`)
  },

  // ---- Tuya ----
  tuyaLatest: (siteId) => request(`/api/tuya/latest?site_id=${encodeURIComponent(siteId)}`),
  tuyaLog: (p) => {
    const q = qs(p)
    return request(`/api/tuya/readings${q ? `?${q}` : ''}`)
  },
  tuyaCombined: (p) => {
    const q = qs(p)
    return request(`/api/tuya/combined${q ? `?${q}` : ''}`)
  },
  tuyaBreakerLatest: (siteId) =>
    request(`/api/tuya/breaker/latest?site_id=${encodeURIComponent(siteId)}`),
  tuyaDischargeLatest: (siteId) =>
    request(`/api/tuya/discharge/latest?site_id=${encodeURIComponent(siteId)}`),
  tuyaBreakerLog: (p) => {
    const q = qs(p)
    return request(`/api/tuya/breaker/readings${q ? `?${q}` : ''}`)
  },
  setTuyaBreaker: (siteId, on) =>
    request('/api/tuya/breaker/switch', { method: 'POST', body: { site_id: siteId, on } }),
  tuyaRfSwitch: (siteId) => request(`/api/tuya/rf-switch?site_id=${encodeURIComponent(siteId)}`),
  setTuyaRfSwitch: (siteId, on) =>
    request('/api/tuya/rf-switch', { method: 'POST', body: { site_id: siteId, on } }),
  tuyaDevices: () => request('/api/tuya/devices'),
  saveTuyaDevices: (id, body) =>
    request(`/api/tuya/devices/${encodeURIComponent(id)}`, { method: 'PUT', body }),
  tuyaSettings: () => request('/api/tuya/settings'),
  saveTuyaSettings: (body) => request('/api/tuya/settings', { method: 'PUT', body }),

  // ---- flow meter ----
  flowMeterLatest: (siteId) =>
    request(`/api/flow-meter/latest${siteId ? `?site_id=${encodeURIComponent(siteId)}` : ''}`),
  flowMeterReadings: (p) => {
    const q = qs(p)
    return request(`/api/flow-meter/readings${q ? `?${q}` : ''}`)
  },
  flowMeterDevices: () => request('/api/flow-meter/devices'),
  flowMeterMapDevice: (id, site_id, name) =>
    request(`/api/flow-meter/devices/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: { site_id, name },
    }),
  flowMeterUnmapDevice: (id) =>
    request(`/api/flow-meter/devices/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // ---- Solis solar inverter ----
  solisLatest: (siteId) =>
    request(`/api/solis/latest${siteId ? `?site_id=${encodeURIComponent(siteId)}` : ''}`),
  solisReadings: (p) => {
    const q = qs(p)
    return request(`/api/solis/readings${q ? `?${q}` : ''}`)
  },
  solisDevices: () => request('/api/solis/devices'),
  solisSaveDevice: (id, body) =>
    request(`/api/solis/devices/${encodeURIComponent(id)}`, { method: 'PUT', body }),
  solisDeleteDevice: (id) =>
    request(`/api/solis/devices/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  solisSettings: () => request('/api/solis/settings'),
  solisSaveSettings: (body) => request('/api/solis/settings', { method: 'PUT', body }),
  solisTest: () => request('/api/solis/test', { method: 'POST' }),
  solisStations: () => request('/api/solis/stations'),
  solisInverters: (stationId) =>
    request(`/api/solis/inverters?station_id=${encodeURIComponent(stationId)}`),
  solisPoll: () => request('/api/solis/poll', { method: 'POST' }),
  solisFetch: (id) => request(`/api/solis/fetch/${encodeURIComponent(id)}`, { method: 'POST' }),

  // ---- users & roles ----
  users: () => request('/api/users'),
  roles: () => request('/api/users/roles'),
  createUser: (body) => request('/api/users', { method: 'POST', body }),
  updateUser: (id, body) => request(`/api/users/${id}`, { method: 'PUT', body }),
  deleteUser: (id) => request(`/api/users/${id}`, { method: 'DELETE' }),

  // ---- file export ----
  download: async (path, filename) => {
    const res = await fetch(BASE + path, { headers: { Authorization: `Bearer ${token}` } })
    if (!res.ok) throw new Error(`Export failed (${res.status})`)
    const url = URL.createObjectURL(await res.blob())
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  },
}

export default api
