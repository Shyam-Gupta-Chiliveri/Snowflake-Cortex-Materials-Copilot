import React, { useEffect, useState } from 'react'
import { get, fmt, num } from '../lib.js'
import { translateReason, useI18n } from '../i18n.jsx'

export default function Groups() {
  const { t, lang } = useI18n()
  const [rows, setRows] = useState(null)
  const [err, setErr] = useState(null)
  useEffect(() => { get('/groups').then(setRows).catch((e) => setErr(e.message)) }, [])
  if (err) return <div className="card err">{err}</div>
  if (!rows) return <p className="muted">{t.loadingRoutes}</p>
  const maxDuct = Math.max(...rows.map((r) => r.ductMean))
  return (
    <>
      <div className="card">
        <div className="hd">
          {t.routesTitle}
          <span className="muted">{t.routesHint}</span>
        </div>
        <table>
          <thead>
            <tr>
              <th>{t.thRoute}</th><th>{t.thProcess}</th><th>{t.thTests}</th><th>HV10</th><th>{t.thBend}</th>
              <th>{t.thDuct}</th><th>{t.thLow}</th><th>{t.thSemDuct}</th><th>{t.thGate}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.routeKey}>
                <td><b>{r.routeKey}</b><div className="muted">V{r.version}{r.groupCode ? ` · ${r.groupCode}` : ''}{r.press ? ` · ${r.press}` : ''}</div></td>
                <td>{r.routeLabel}</td>
                <td className="num">{fmt(r.tests)}</td>
                <td className="num">{num(r.hv10Mean)}</td>
                <td className="num">{num(r.bendMean, 0)}</td>
                <td className="num">{num(r.ductMean)}</td>
                <td className="num">{num(r.lowDuctSharePct)}</td>
                <td className="num">{r.sem ? num(r.sem.semDuctileMean) : '—'}</td>
                <td>
                  <span className={`chip ${r.gate.recommended ? 'pos' : 'neg'}`}>{r.gate.recommended ? t.recommended : t.blocked}</span>
                  {r.gate.warnings.length ? <div className="muted">{translateReason(r.gate.warnings[0], lang)}</div> : null}
                  {r.gate.reasons[0] ? <div className="muted">{translateReason(r.gate.reasons[0], lang)}</div> : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="card" style={{ marginTop: 16 }}>
        <div className="hd">{t.ductRank}</div>
        {rows.map((r) => (
          <div className="barrow" key={r.routeKey}>
            <span>{r.routeKey}</span>
            <div className="track"><div className={`fill${r.gate.recommended ? ' gold' : r.ductMean < 23 ? ' neg' : ''}`} style={{ width: `${(100 * r.ductMean) / maxDuct}%` }} /></div>
            <b className="num">{num(r.ductMean)} %</b>
          </div>
        ))}
      </div>
      <p className="footer">{t.groupsFoot}</p>
    </>
  )
}
