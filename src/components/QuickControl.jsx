import Icon from './Icons'
import { Card } from './ui'
import store from '../lib/store'

/** Pump start/stop, auto-threshold rail and AUTO/MANUAL toggle. */
export default function QuickControl({ live, can }) {
  const running = live.pumpRunning
  const auto = live.mode === 'AUTO'
  const canControl = !can || can('pump.control')
  const canMode = !can || can('pump.mode')
  const level = live.tankLevel

  const hint = auto
    ? running
      ? `AUTO · Filling tank — motor stops at 96% (now ${level.toFixed(0)}%)`
      : level >= 96
        ? 'AUTO · Tank full — motor restarts when level drops to 40%'
        : `AUTO · Tank draining — motor starts at 40% (now ${level.toFixed(0)}%)`
    : running
      ? 'MANUAL · Motor running — press Stop to halt the pump'
      : 'MANUAL · Motor stopped — press Start to run the pump'

  return (
    <Card title="Quick Control">
      <div className={`qc-state ${running ? 'run' : 'stop'}`}>
        <i />
        <div>
          <b>{running ? 'PUMP RUNNING' : 'PUMP STOPPED'}</b>
          <span>{hint}</span>
        </div>
      </div>

      <div className="qc-buttons">
        <button
          className="qc-btn start"
          disabled={running || !canControl}
          title={canControl ? undefined : 'Your role cannot control the pump'}
          onClick={() => store.startPump(true)}
        >
          <Icon.play size={18} /> Start Pump
        </button>
        <button
          className={`qc-btn stop${running ? ' armed' : ''}`}
          disabled={!running || !canControl}
          title={canControl ? undefined : 'Your role cannot control the pump'}
          onClick={() => store.stopPump(true)}
        >
          <Icon.stopc size={18} /> Stop Pump
        </button>
      </div>

      {!canControl && (
        <div style={{ fontSize: 11.8, color: 'var(--text-3)', marginTop: 9 }}>
          Viewer role — pump control is read-only for you.
        </div>
      )}

      <div className="qc-level">
        <div className="qc-level-head">
          <span>Tank level</span>
          <b style={{ color: 'var(--brand)' }}>{level.toFixed(1)}%</b>
        </div>
        <div className="qc-level-track">
          <div className="hbar" style={{ height: 10 }}>
            <i style={{ width: `${level}%`, background: 'var(--tank-water)' }} />
          </div>
          <span className="qc-mark start-mark" style={{ left: '40%' }} title="Auto start threshold" />
          <span className="qc-mark stop-mark" style={{ left: '96%' }} title="Auto stop threshold" />
        </div>
        <div className="qc-level-legend">
          <span>
            <i className="dot-ok" /> Start &lt; 40%
          </span>
          <span>
            <i className="dot-crit" /> Stop ≥ 96%
          </span>
        </div>
      </div>

      <div className="qc-mode">
        <span>Mode:</span>
        <div className="seg">
          <button className={auto ? 'on' : ''} disabled={!canMode} onClick={() => store.setMode('AUTO')}>
            AUTO
          </button>
          <button className={auto ? '' : 'on'} disabled={!canMode} onClick={() => store.setMode('MANUAL')}>
            MANUAL
          </button>
        </div>
      </div>
    </Card>
  )
}
