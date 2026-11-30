import React, { useEffect, useState } from 'react'
import { get, fmt, num } from '../lib.js'
import { useI18n } from '../i18n.jsx'

export default function Sem() {
  const { t } = useI18n()
  const [sem, setSem] = useState(null)
  const [err, setErr] = useState(null)
  useEffect(() => { get('/sem').then(setSem).catch((e) => setErr(e.message)) }, [])
  if (err) return <div className="card err">{err}</div>
  if (!sem) return <p className="muted">{t.loadingSem}</p>
  const mapped = (sem.mapping || []).reduce((s, m) => s + m.images, 0)
  return (
    <>
      <div className="grid g4">
        <div className="card kpi"><div className="l">{t.semImages}</div><div className="v">{fmt(sem.images)}</div><div className="h">{t.semModel}</div></div>
        <div className="card kpi"><div className="l">{t.semLinked}</div><div className="v">{fmt((sem.byRoute || []).reduce((s, r) => s + r.images, 0))}</div><div className="h">{t.semOf(fmt(mapped))}</div></div>
        <div className="card kpi"><div className="l">{t.semRoutes}</div><div className="v">{(sem.byRoute || []).length}</div><div className="h">{t.semUnmapped}</div></div>
        <div className="card kpi warn"><div className="l">{t.semCleavage}</div><div className="v">{(sem.byRoute || []).filter((r) => r.cleavageDominatedPct >= 50).length}</div><div className="h">{t.semDimple}</div></div>
      </div>
      <div className="grid g2" style={{ marginTop: 16 }}>
        <div className="card">
          <div className="hd">{t.semHow}</div>
          <table>
            <thead><tr><th>{t.thMapping}</th><th>{t.thImages}</th></tr></thead>
            <tbody>{(sem.mapping || []).map((m) => <tr key={m.mapping}><td>{m.mapping}</td><td className="num">{fmt(m.images)}</td></tr>)}</tbody>
          </table>
        </div>
        <div className="card">
          <div className="hd">{t.semRead}</div>
          <ul className="list">
            {t.semNotes.map((note) => <li key={note}>{note}</li>)}
          </ul>
        </div>
      </div>
      <div className="card" style={{ marginTop: 16 }}>
        <div className="hd">{t.semByRoute}</div>
        <table>
          <thead><tr><th>{t.thRoute}</th><th>{t.thImages}</th><th>{t.thSemDuct}</th><th>{t.thStd}</th><th>{t.thCleavage}</th></tr></thead>
          <tbody>
            {(sem.byRoute || []).map((r) => (
              <tr key={r.routeKey}>
                <td><b>{r.routeKey}</b></td>
                <td className="num">{fmt(r.images)}</td>
                <td className="num">{num(r.semDuctileMean)}</td>
                <td className="num">{num(r.semDuctileStd)}</td>
                <td className="num">{num(r.cleavageDominatedPct)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
