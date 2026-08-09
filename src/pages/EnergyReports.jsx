import { useMemo, useState } from 'react'
import Icon from '../components/Icons'
import { Card, PageTitle } from '../components/ui'
import { LineChart, BarChart } from '../components/charts'
import api from '../lib/api'

const TARIFF = 8.84

const summarize = (chart, days) => {
  const total = days.reduce((sum, d) => sum + d.kwh, 0)
  return { chart, total, cost: total * TARIFF, water: days.reduce((s, d) => s + d.m3, 0) }
}

const rangeLabel = (r) => (r === '7d' ? '7 days' : r === '30d' ? '30 days' : '12 months')

export default function EnergyReports({ snap, can }) {
  const { live, history } = snap
  const canExport = !can || can('reports.export')
  const [range, setRange] = useState('30d')

  const { chart, total, cost, water } = useMemo(() => {
    if (range === '7d') {
      const days = history.daily.slice(-7)
      return summarize(days.map((d) => ({ label: d.label, full: d.label, v: d.kwh })), days)
    }
    if (range === '30d') {
      const days = history.daily
      return summarize(days.map((d) => ({ label: d.label, full: d.label, v: d.kwh })), days)
    }
    const months = history.monthly
    return {
      chart: months.map((m) => ({ label: m.label, full: m.label, v: m.kwh })),
      total: months.reduce((s, m) => s + m.kwh, 0),
      cost: months.reduce((s, m) => s + m.kwh, 0) * TARIFF,
      water: months.reduce((s, m) => s + m.m3, 0),
    }
  }, [range, history])

  const specificEnergy = water > 0 ? total / water : 0
  const monthKwh = history.daily.slice(-22).reduce((s, d) => s + d.kwh, 0)

  return (
    <>
      <PageTitle
        title="Energy & Reports"
        crumb={`Tariff: ৳${TARIFF.toFixed(2)} / kWh · Meter EM-230-0142`}
      >
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            className="btn-secondary"
            disabled={!canExport}
            title={canExport ? undefined : 'Your role cannot export reports'}
            onClick={() =>
              api
                .download(
                  `/api/sites/${snap.siteId}/reports/export.csv`,
                  `maxtap-${snap.siteId}-daily.csv`
                )
                .catch((e) => alert(e.message))
            }
          >
            <Icon.download size={14} style={{ verticalAlign: '-2px', marginRight: 6 }} />
            Export CSV
          </button>
          <button
            className="btn-solid"
            disabled={!canExport}
            title={canExport ? undefined : 'Your role cannot export reports'}
            onClick={() =>
              api
                .download(
                  `/api/sites/${snap.siteId}/reports/export.json`,
                  `maxtap-${snap.siteId}-report.json`
                )
                .catch((e) => alert(e.message))
            }
          >
            <Icon.report size={14} style={{ verticalAlign: '-2px', marginRight: 6 }} />
            Monthly Report (JSON)
          </button>
        </div>
      </PageTitle>

      <div className="grid-4">
        <Card>
          <div className="big-metric">
            <div className="v" style={{ color: 'var(--purple)' }}>
              {live.energyTotal.toFixed(1)}
              <small> kWh</small>
            </div>
            <div className="l">Totalizer (lifetime)</div>
          </div>
        </Card>
        <Card>
          <div className="big-metric">
            <div className="v">
              {total.toFixed(0)}
              <small> kWh</small>
            </div>
            <div className="l">Consumption ({rangeLabel(range)})</div>
          </div>
        </Card>
        <Card>
          <div className="big-metric">
            <div className="v" style={{ color: 'var(--warn)' }}>
              ৳{cost.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </div>
            <div className="l">Estimated Cost ({rangeLabel(range)})</div>
          </div>
        </Card>
        <Card>
          <div className="big-metric">
            <div className="v" style={{ color: 'var(--info)' }}>
              {specificEnergy.toFixed(2)}
              <small> kWh/m³</small>
            </div>
            <div className="l">Specific Energy</div>
          </div>
        </Card>
      </div>

      <Card
        className="mt"
        title="Energy Consumption"
        action={
          <div className="seg">
            {[
              ['7d', 'Last 7 days'],
              ['30d', 'Last 30 days'],
              ['12m', '12 months'],
            ].map(([id, label]) => (
              <button key={id} className={range === id ? 'on' : ''} onClick={() => setRange(id)}>
                {label}
              </button>
            ))}
          </div>
        }
      >
        <BarChart
          data={chart}
          height={230}
          unit="kWh"
          labelEvery={range === '30d' ? 4 : 1}
          formatV={(v) => (+v).toFixed(0)}
        />
      </Card>

      <div className="dash-mid mt">
        <Card title="Energy vs Water Delivered — last 30 days">
          <LineChart
            data={history.daily.map((d) => ({ label: d.label, v: d.m3 }))}
            height={185}
            unit="m³ water"
            color="var(--chart-area-2)"
            labelEvery={5}
            showDots
            formatV={(v) => (+v).toFixed(0)}
          />
          <div className="diagram-note">
            Water output tracks energy input at ≈{' '}
            {specificEnergy ? (1 / specificEnergy).toFixed(2) : '—'} m³ per kWh.
          </div>
        </Card>

        <Card title="Billing Summary — this month">
          <div className="kv-list">
            <div className="kv-row">
              <span className="k">Energy consumed</span>
              <span className="v">{monthKwh.toFixed(1)} kWh</span>
            </div>
            <div className="kv-row">
              <span className="k">Energy charge</span>
              <span className="v">৳{(monthKwh * TARIFF).toFixed(0)}</span>
            </div>
            <div className="kv-row">
              <span className="k">Demand charge</span>
              <span className="v">৳84</span>
            </div>
            <div className="kv-row">
              <span className="k">Meter rent</span>
              <span className="v">৳40</span>
            </div>
            <div className="kv-row">
              <span className="k">VAT (5%)</span>
              <span className="v">৳{(monthKwh * TARIFF * 0.05 + 6.2).toFixed(0)}</span>
            </div>
            <div className="kv-row">
              <span className="k td-strong">Estimated bill</span>
              <span className="v" style={{ color: 'var(--brand)', fontSize: 16 }}>
                ৳{(monthKwh * TARIFF * 1.05 + 130.2).toFixed(0)}
              </span>
            </div>
          </div>
        </Card>
      </div>

      <Card className="mt" title="Daily Report — last 10 days">
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Date</th>
                <th>Energy (kWh)</th>
                <th>Water (m³)</th>
                <th>Run Hours</th>
                <th>Starts</th>
                <th>kWh/m³</th>
                <th>Cost (৳)</th>
              </tr>
            </thead>
            <tbody>
              {history.daily
                .slice(-10)
                .reverse()
                .map((d) => (
                  <tr key={d.label}>
                    <td className="td-strong">{d.label}</td>
                    <td>{d.kwh.toFixed(1)}</td>
                    <td>{d.m3.toFixed(1)}</td>
                    <td>{d.runHours.toFixed(1)} h</td>
                    <td>{d.starts}</td>
                    <td>{(d.kwh / d.m3).toFixed(2)}</td>
                    <td>{(d.kwh * TARIFF).toFixed(0)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  )
}
