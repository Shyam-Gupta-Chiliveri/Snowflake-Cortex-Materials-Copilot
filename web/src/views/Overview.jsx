import React, { useEffect, useState } from 'react'
import { get, fmt, num } from '../lib.js'
import { useI18n } from '../i18n.jsx'

export default function Overview() {
  const { t } = useI18n()
  const [kpis, setKpis] = useState(null)
  const [groups, setGroups] = useState([])
  const [pipe, setPipe] = useState(null)
  const [err, setErr] = useState(null)

  useEffect(() => {
    Promise.all([get('/kpis'), get('/groups'), get('/pipeline')])
      .then(([k, g, p]) => { setKpis(k); setGroups(g); setPipe(p) })
      .catch((e) => setErr(e.message))
  }, [])

  if (err) return <div className="card err">{t.overviewErr}: {err}. Start the API with <code>npm start</code>.</div>
  if (!kpis) return <p className="muted">{t.loadingOverview}</p>

  const maxDuct = Math.max(...groups.map((g) => g.ductMean), 1)
  const layers = {}
  for (const o of pipe?.objects || []) (layers[o.layer] ||= []).push(o)
  const story = t.story

  return (
    <>
      <div className="hero">
        <div className="eyebrow">{t.eyebrow}</div>
        <h2>{t.heroTitle}</h2>
        <p>{t.heroBody(fmt(kpis.tests), fmt(kpis.semImages))}</p>
        <div className="cta">
          <a className="btn" href="#/chat">{t.askCopilot}</a>
          <a className="btn ghost" href="#/groups">{t.compareGroups}</a>
          <a className="btn ghost" href="#/sem">{t.openSem}</a>
          <span className="chip artifact">{t.artifact}</span>
          <span className="chip target">{t.target}</span>
        </div>
      </div>

      <div className="grid g4" style={{ marginTop: 16 }}>
        <div className="card kpi good">
          <div className="l">{t.kpiRoute}</div>
          <div className="v" style={{ fontSize: 24, marginTop: 8 }}>{kpis.recommended}</div>
          <div className="h">{kpis.recommendedLabel}</div>
        </div>
        <div className="card kpi">
          <div className="l">{t.kpiMean}</div>
          <div className="v">{num(kpis.ductMean)}<small>% / {num(kpis.hv10Mean)}</small></div>
          <div className="h">{t.kpiOn(kpis.recommended)}</div>
        </div>
        <div className={`card kpi ${kpis.openNcrs ? 'warn' : ''}`}>
          <div className="l">{t.kpiOpen}</div>
          <div className="v">{kpis.openNcrs}</div>
          <div className="h">{t.kpiFailing(kpis.failingRoutes)}</div>
        </div>
        <div className="card kpi">
          <div className="l">{t.kpiTests}</div>
          <div className="v">{fmt(kpis.tests)}<small>/ {fmt(kpis.semImages)}</small></div>
          <div className="h">{t.kpiHv(kpis.hvOrderViolations, kpis.sumNot100)}</div>
        </div>
      </div>

      <h3 style={{ margin: '26px 2px 12px', fontSize: 15 }}>{t.journeyTitle}</h3>
      <div className="journey">
        {t.steps.map(([n, title, d, href]) => (
          <a className="step" href={href} key={n}><div className="n">{n}</div><b>{title}</b><span>{d}</span></a>
        ))}
      </div>

      <div className="grid g2" style={{ marginTop: 16 }}>
        <div className="card">
          <div className="hd">{t.ductTitle} <span className="muted">{t.goldHint}</span></div>
          {groups.map((g) => (
            <div className="barrow" key={g.routeKey}>
              <span>{g.routeKey}</span>
              <div className="track"><div className={`fill${g.gate.recommended ? ' gold' : g.ductMean < 23 ? ' neg' : ''}`} style={{ width: `${(100 * g.ductMean) / maxDuct}%` }} /></div>
              <b className="num">{num(g.ductMean)} %</b>
            </div>
          ))}
        </div>
        <div className="card">
          <div className="hd">{t.whatIs}</div>
          <ul className="list">
            <li>{story[0]}</li>
            <li>{story[1](num(kpis.temperingSlope, 4))}</li>
            <li>{story[2]}</li>
            <li>{story[3]}</li>
            <li>{t.serving(kpis.source, kpis.llm || 'mocked', kpis.search)}</li>
          </ul>
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="hd">{t.blocks}</div>
        <div className="caps">
          {t.caps.map(([title, d]) => (
            <div className="cap" key={title}><div className="t">{title}</div><p>{d}</p></div>
          ))}
        </div>
      </div>

      {pipe?.objects ? (
        <div className="card" style={{ marginTop: 16 }}>
          <div className="hd">{t.lineage} <span className="muted">{t.objects(pipe.objects.length)}</span></div>
          {Object.entries(layers).map(([layer, items]) => (
            <div className="layer" key={layer}>
              <div className="ln">{layer}</div>
              <div className="items">
                {items.map((o) => (
                  <div className="box" key={o.id}><b>{o.id}</b><span className="muted">{o.type} · {o.what}</span></div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : null}

      <div className="card" style={{ marginTop: 16 }}>
        <div className="hd">{t.related} <span className="muted">{t.relatedHint}</span></div>
        <div className="caps">
          {t.relatedApps.map(([title, href, host, blurb]) => (
            <div className="cap" key={href}>
              <div className="t">{title} <span className="chip live">{t.live}</span></div>
              <p><a href={href} target="_blank" rel="noreferrer">{host}</a> — {blurb}</p>
            </div>
          ))}
        </div>
      </div>
      <p className="footer">{t.overviewFoot}</p>
    </>
  )
}
