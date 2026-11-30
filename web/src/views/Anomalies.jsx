import React, { useEffect, useState } from 'react'
import { get, num } from '../lib.js'
import { statusLabel, translateReason, useI18n } from '../i18n.jsx'

export default function Anomalies() {
  const { t, lang } = useI18n()
  const [data, setData] = useState(null)
  const [err, setErr] = useState(null)
  useEffect(() => { get('/anomalies').then(setData).catch((e) => setErr(e.message)) }, [])
  if (err) return <div className="card err">{err}</div>
  if (!data) return <p className="muted">{t.loadingNcr}</p>
  return (
    <>
      <div className="grid g3">
        <div className={`card kpi ${data.openNcrs.length ? 'warn' : ''}`}>
          <div className="l">{t.openNcrs}</div>
          <div className="v">{data.openNcrs.length}</div>
          <div className="h">{t.openHint}</div>
        </div>
        <div className="card kpi bad">
          <div className="l">{t.failingGate}</div>
          <div className="v">{data.failingRoutes.length}</div>
          <div className="h">{t.failingHint}</div>
        </div>
        <div className="card kpi">
          <div className="l">{t.cleavageSem}</div>
          <div className="v">{data.cleavage.length}</div>
          <div className="h">{t.cleavageHint}</div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="hd">{t.openTitle}</div>
        <table>
          <thead><tr><th>{t.thNcr}</th><th>{t.thRoute}</th><th>{t.thPart}</th><th>{t.thOpened}</th><th>{t.thCategory}</th><th>{t.thSummary}</th></tr></thead>
          <tbody>
            {data.openNcrs.map((n) => (
              <tr key={n.ncrId}>
                <td><b>{n.ncrId}</b><div className="muted">{n.severity || statusLabel(n.status, t)}</div></td>
                <td>{n.routeKey}</td>
                <td>{n.part}</td>
                <td className="num">{n.openedOn}</td>
                <td>{n.category}</td>
                <td>{n.summary || n.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="hd">{t.blockedRoutes}</div>
        <table>
          <thead><tr><th>{t.thRoute}</th><th>{t.thDuct}</th><th>HV10</th><th>{t.thLow}</th><th>{t.thReasons}</th></tr></thead>
          <tbody>
            {data.failingRoutes.map((r) => (
              <tr key={r.routeKey}>
                <td><b>{r.routeKey}</b><div className="muted">{r.routeLabel}</div></td>
                <td className="num">{num(r.ductMean)}</td>
                <td className="num">{num(r.hv10Mean)}</td>
                <td className="num">{num(r.lowDuctSharePct)}</td>
                <td>{r.reasons.map((reason) => translateReason(reason, lang)).join('; ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="hd">{t.closedTitle} <span className="muted">{t.closedHint}</span></div>
        <table>
          <thead><tr><th>{t.thNcr}</th><th>{t.thRoute}</th><th>{t.thStatus}</th><th>{t.thCategory}</th><th>{t.thDescription}</th></tr></thead>
          <tbody>
            {data.closedNcrs.map((n) => (
              <tr key={n.ncrId}>
                <td><b>{n.ncrId}</b></td>
                <td>{n.routeKey}</td>
                <td><span className="chip ghost">{statusLabel(n.status, t)}</span></td>
                <td>{n.category}</td>
                <td>{n.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="footer">{t.ncrFoot}</p>
    </>
  )
}
