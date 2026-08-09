import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import api, { setToken } from './lib/api'
import store from './lib/store'
import Login from './login/Login'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import { PAGES } from './pages'
import Dashboard from './pages/Dashboard'

const readPage = () => {
  const p = window.location.pathname.replace(/^\/+|\/+$/g, '')
  return PAGES[p] ? p : 'dashboard'
}

const readToken = () => localStorage.getItem('mt-token') || sessionStorage.getItem('mt-token')

const clearToken = () => {
  localStorage.removeItem('mt-token')
  sessionStorage.removeItem('mt-token')
}

function Splash({ text }) {
  return (
    <div
      style={{
        height: '100vh',
        display: 'grid',
        placeItems: 'center',
        background: 'var(--page)',
        color: 'var(--text-2)',
        fontWeight: 600,
      }}
    >
      <div style={{ textAlign: 'center' }}>
        <div className="tb-pill online" style={{ display: 'inline-flex', marginBottom: 14 }}>
          <span className="dot" /> MAX TAP
        </div>
        <div>{text}</div>
      </div>
    </div>
  )
}

export default function App() {
  const snap = useSyncExternalStore(store.subscribe, store.getSnapshot)
  const [theme, setTheme] = useState(() => localStorage.getItem('mt-theme') || 'light')
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(true)
  const [page, setPage] = useState(readPage)
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const navigate = useCallback((next) => {
    setPage(next)
    const path = `/${next}`
    if (window.location.pathname !== path) window.history.pushState({}, '', path)
  }, [])

  useEffect(() => {
    const onPop = () => setPage(readPage())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('mt-theme', theme)
  }, [theme])

  useEffect(() => {
    const token = readToken()
    if (!token) {
      setChecking(false)
      return
    }
    setToken(token)
    api
      .me()
      .then(({ user: u }) => {
        setUser(u)
        store.start(token)
      })
      .catch(() => clearToken())
      .finally(() => setChecking(false))
  }, [])

  const toggleTheme = useCallback(() => setTheme((t) => (t === 'light' ? 'dark' : 'light')), [])

  const handleLogin = (u, token, remember) => {
    clearToken()
    ;(remember ? localStorage : sessionStorage).setItem('mt-token', token)
    setUser(u)
    navigate('dashboard')
    store.start(token)
  }

  const handleLogout = () => {
    clearToken()
    store.stop()
    setUser(null)
  }

  if (checking) return <Splash text="Checking your session…" />
  if (!user) return <Login onLogin={handleLogin} theme={theme} onToggleTheme={toggleTheme} />
  if (!snap.ready || !snap.live) return <Splash text="Connecting to controller…" />

  const can = (perm) => user.permissions?.includes(perm)
  const Page = PAGES[page] || Dashboard
  const unackCount = snap.events.filter((e) => !e.ack).length

  return (
    <div className="app">
      <Sidebar
        page={page}
        onNavigate={navigate}
        sites={snap.sites}
        siteId={snap.siteId}
        onSiteChange={(id) => store.setSite(id)}
        unackCount={unackCount}
        collapsed={!sidebarOpen}
        can={can}
      />
      <div className="main-col">
        <Topbar
          snap={snap}
          user={user}
          theme={theme}
          onToggleTheme={toggleTheme}
          onToggleSidebar={() => setSidebarOpen((v) => !v)}
          onSiteChange={(id) => store.setSite(id)}
          onLogout={handleLogout}
          onNavigate={navigate}
        />
        <main className="content">
          <Page snap={snap} onNavigate={navigate} user={user} can={can} />
        </main>
      </div>
    </div>
  )
}
