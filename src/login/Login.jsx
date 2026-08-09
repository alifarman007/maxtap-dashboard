import { useState } from 'react'
import api from '../lib/api'
import Icon from '../components/Icons'
import HeroAnim from './HeroAnim'
import FormVibe from './FormVibe'
import { IotStrip, IoFlag, TypeFx, useTypeFx } from './fx'

export default function Login({ onLogin, theme, onToggleTheme }) {
  const [stage, setStage] = useState('login')
  const [pending, setPending] = useState(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [show, setShow] = useState(false)
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const emailOk = /^\S+@\S+\.\S+$/.test(email.trim())

  const [emailFx, emailSpawn] = useTypeFx()
  const [passFx, passSpawn] = useTypeFx()
  const [newFx, newSpawn] = useTypeFx()
  const [confirmFx, confirmSpawn] = useTypeFx()

  const submitLogin = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const { token, user } = await api.login(email.trim().toLowerCase(), password)
      onLogin(user, token, remember)
    } catch (err) {
      if (err.code === 'PASSWORD_NOT_SET') {
        setPending({ name: err.data.name })
        setStage('setup')
        setPassword('')
        setConfirm('')
      } else {
        setError(err.message)
      }
      setBusy(false)
    }
  }

  const submitSetup = async (e) => {
    e.preventDefault()
    setError('')
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }
    setBusy(true)
    try {
      const { token, user } = await api.setPassword(email.trim().toLowerCase(), password)
      onLogin(user, token, remember)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  const backToLogin = () => {
    setStage('login')
    setPending(null)
    setPassword('')
    setConfirm('')
    setError('')
  }

  return (
    <div className="login-page">
      <div className="login-hero">
        <div className="login-brand">
          <Icon.logo size={52} />
          <div>
            <h1>MAX TAP</h1>
            <p>WATER &amp; ENERGY METER</p>
          </div>
        </div>

        <div className="login-hero-body">
          <h2>Smart water pump monitoring &amp; control</h2>
          <p>
            Real-time energy metering, water level sensing, flow monitoring and aquifer tracking
            for your pump sites — with automatic dry-run and overload protection.
          </p>
          <div className="hero-stats">
            <div className="hero-stat">
              <b>5</b>
              <span>Active Sites</span>
            </div>
            <div className="hero-stat">
              <b>99.2%</b>
              <span>Uptime (30d)</span>
            </div>
            <div className="hero-stat">
              <b>18,432 m³</b>
              <span>Water Delivered</span>
            </div>
            <div className="hero-stat">
              <b>1,245 kWh</b>
              <span>Energy Metered</span>
            </div>
          </div>
        </div>

        <HeroAnim />

        <div className="login-foot">
          © 2026 Max Tap Ltd. · support@maxtap.com · +880 1742 042031
        </div>
      </div>

      <div className="login-form-side" style={{ position: 'relative', overflow: 'hidden' }}>
        <FormVibe />

        <button
          className="tb-icon-btn login-theme-btn"
          onClick={onToggleTheme}
          title={theme === 'light' ? 'Dark mode' : 'Light mode'}
        >
          {theme === 'light' ? <Icon.moon size={19} /> : <Icon.sun size={19} />}
        </button>

        {stage === 'login' ? (
          <form className="login-card" onSubmit={submitLogin}>
            <h3>Welcome back 👋</h3>
            <p className="sub">Sign in to your water &amp; energy meter dashboard</p>

            <IotStrip labels={['CLOUD LINK', 'MQTT BROKER', 'GRID 230V']} />

            {error && (
              <div className="login-error iot">
                <span className="led crit" />
                <span className="err-code">AUTH-ERR</span>
                {error}
              </div>
            )}

            <div className="field">
              <div className="label-row">
                <label>Email Address</label>
                <IoFlag
                  state={email ? (emailOk ? 'ok' : 'warn') : 'idle'}
                  text={email ? (emailOk ? 'SIGNAL OK' : 'SIGNAL WEAK') : 'AWAITING INPUT'}
                />
              </div>
              <div className="input-wrap">
                <input
                  type="email"
                  value={email}
                  required
                  autoComplete="username"
                  className="input-water"
                  placeholder="you@maxtap.com"
                  onChange={(e) => {
                    setEmail(e.target.value)
                    emailSpawn('drop')
                  }}
                />
                <TypeFx parts={emailFx} />
                <span className="trail">
                  <Icon.mail size={16} />
                </span>
              </div>
            </div>

            <div className="field">
              <div className="label-row">
                <label>Password</label>
                <IoFlag
                  state={password ? 'ok' : 'idle'}
                  text={password ? 'KEY PRESENT' : 'AWAITING KEY'}
                />
              </div>
              <div className="input-wrap">
                <input
                  type={show ? 'text' : 'password'}
                  value={password}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="input-power"
                  onChange={(e) => {
                    setPassword(e.target.value)
                    passSpawn('bolt')
                  }}
                />
                <TypeFx parts={passFx} />
                <button
                  type="button"
                  className="trail"
                  onClick={() => setShow((v) => !v)}
                  title={show ? 'Hide password' : 'Show password'}
                >
                  {show ? <Icon.eyeOff size={16} /> : <Icon.eye size={16} />}
                </button>
              </div>
            </div>

            <div className="login-row">
              <label>
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                Remember me
              </label>
              <a href="#" onClick={(e) => e.preventDefault()}>
                Forgot password?
              </a>
            </div>

            <button className="btn-primary" disabled={busy}>
              {busy ? 'Signing in…' : 'Sign In'}
            </button>
          </form>
        ) : (
          <form className="login-card" onSubmit={submitSetup}>
            <h3>Set your password 🔐</h3>
            <p className="sub">
              Welcome, <b>{pending?.name}</b>! This is your first sign-in. Choose a password for{' '}
              <b>{email}</b>.
            </p>

            <IotStrip labels={['CLOUD LINK', 'SECURE CHANNEL', 'PROVISIONING']} />

            {error && (
              <div className="login-error iot">
                <span className="led crit" />
                <span className="err-code">VALIDATION</span>
                {error}
              </div>
            )}

            <div className="field">
              <div className="label-row">
                <label>New Password</label>
                <IoFlag
                  state={password ? (password.length >= 6 ? 'ok' : 'warn') : 'idle'}
                  text={password ? (password.length >= 6 ? 'KEY OK' : 'WEAK KEY') : 'AWAITING KEY'}
                />
              </div>
              <div className="input-wrap">
                <input
                  type={show ? 'text' : 'password'}
                  value={password}
                  required
                  autoComplete="new-password"
                  placeholder="At least 6 characters"
                  autoFocus
                  className="input-power"
                  onChange={(e) => {
                    setPassword(e.target.value)
                    newSpawn('bolt')
                  }}
                />
                <TypeFx parts={newFx} />
                <button
                  type="button"
                  className="trail"
                  onClick={() => setShow((v) => !v)}
                  title={show ? 'Hide password' : 'Show password'}
                >
                  {show ? <Icon.eyeOff size={16} /> : <Icon.eye size={16} />}
                </button>
              </div>
            </div>

            <div className="field">
              <div className="label-row">
                <label>Confirm Password</label>
                <IoFlag
                  state={confirm ? (confirm === password ? 'ok' : 'warn') : 'idle'}
                  text={confirm ? (confirm === password ? 'SYNCED' : 'MISMATCH') : 'STANDBY'}
                />
              </div>
              <div className="input-wrap">
                <input
                  type={show ? 'text' : 'password'}
                  value={confirm}
                  required
                  autoComplete="new-password"
                  placeholder="Repeat the password"
                  className="input-water"
                  onChange={(e) => {
                    setConfirm(e.target.value)
                    confirmSpawn('drop')
                  }}
                />
                <TypeFx parts={confirmFx} />
                <span className="trail">
                  <Icon.shield size={16} />
                </span>
              </div>
            </div>

            <button className="btn-primary" disabled={busy}>
              {busy ? 'Saving…' : 'Set Password & Sign In'}
            </button>

            <div className="login-row" style={{ marginTop: 14, justifyContent: 'center' }}>
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault()
                  backToLogin()
                }}
              >
                ← Back to sign in
              </a>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
