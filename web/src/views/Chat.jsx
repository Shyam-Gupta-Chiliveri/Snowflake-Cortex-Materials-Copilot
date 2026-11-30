import React, { useEffect, useRef, useState } from 'react'
import { get, post, esc, md, fmt } from '../lib.js'
import { useI18n } from '../i18n.jsx'

function Answer({ d }) {
  const { t } = useI18n()
  const c = d.critic || {}
  const verdict = c.verdict === 'pass' ? <span className="chip pos">{t.criticGrounded}</span>
    : c.verdict === 'revised' ? <span className="chip crit">{t.criticReplaced}</span>
      : <span className="chip neg">{t.criticBlocked}</span>
  const rec = c.recommended === true ? <span className="chip pos">{t.recommended}</span>
    : c.recommended === false ? <span className="chip neg">{t.notRecommended}</span> : null
  const total = (d.steps || []).reduce((a, s) => a + (s.ms || 0), 0)
  return (
    <>
      <div dangerouslySetInnerHTML={{ __html: md(d.answer) }} />
      <div className="meta">
        {rec}{verdict}
        <span className="chip ghost">{esc(d.provider)}{d.model ? ` · ${d.model}` : ''}</span>
      </div>
      <details>
        <summary>{t.howGot((d.steps || []).length, total)}</summary>
        <ul className="steps">
          {(d.steps || []).map((s, i) => (
            <li key={i}>
              <span className="n">{i + 1}</span>
              <span><b>{s.agent}</b> <span className="tool">{s.tool} · {s.ms} ms</span><br />{s.summary}</span>
            </li>
          ))}
        </ul>
      </details>
      {d.citations?.length ? (
        <details>
          <summary>{t.sources(d.citations.length)}</summary>
          <ul className="cites">
            {d.citations.map((x) => <li key={x.ref}><b>{x.ref}</b> {x.title} <i>({x.kind})</i></li>)}
          </ul>
        </details>
      ) : null}
    </>
  )
}

export default function Chat() {
  const { t, lang } = useI18n()
  const [kpis, setKpis] = useState(null)
  const [messages, setMessages] = useState([])
  const [q, setQ] = useState('')
  const [busy, setBusy] = useState(false)
  const bottom = useRef(null)

  useEffect(() => { get('/kpis').then(setKpis).catch(() => {}) }, [])
  useEffect(() => { bottom.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, busy])

  async function ask(question) {
    const text = String(question || q).trim()
    if (!text || busy) return
    setQ('')
    setBusy(true)
    setMessages((m) => [...m, { role: 'user', text }])
    try {
      const d = await post('/ask', { question: text, lang })
      setMessages((m) => [...m, { role: 'bot', d }])
    } catch (e) {
      setMessages((m) => [...m, { role: 'bot', error: e.message }])
    }
    setBusy(false)
  }

  return (
    <div className="grid g-copilot">
      <div className="joule">
        <div className="jhead">
          <div className="t"><span className="spark">✦</span> {t.copilot}</div>
          <div className="d">{t.productLine}</div>
        </div>
        <div className="msgs">
          {messages.length === 0 && !busy ? (
            <div className="msg bot"><p>{t.empty}</p></div>
          ) : null}
          {messages.map((m, i) => m.role === 'user'
            ? <div className="msg user" key={i}>{m.text}</div>
            : <div className="msg bot" key={i}>{m.error ? <p>{t.sorry}: {m.error}</p> : <Answer d={m.d} />}</div>)}
          {busy ? <div className="msg bot"><span className="typing">{t.routing}</span></div> : null}
          <div ref={bottom} />
        </div>
        <div className="suggest">
          {t.suggestions.slice(0, 4).map((s) => (
            <button key={s} type="button" onClick={() => ask(s)}>{s}</button>
          ))}
        </div>
        <form className="ask" onSubmit={(e) => { e.preventDefault(); ask() }}>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.placeholder} maxLength={2000} aria-label={t.placeholder} />
          <button className="btn" type="submit" disabled={busy}>{t.ask}</button>
        </form>
      </div>

      <div className="stack">
        <div className="card">
          <div className="hd">{t.whatSees}</div>
          <ul className="list">
            <li>{kpis ? t.seeTests(fmt(kpis.tests), kpis.routeCount) : t.seeDefault}</li>
            <li>{t.seeGate}</li>
            <li>{t.seeSem}</li>
            <li>{t.seeNcr}</li>
            <li>{t.seeCritic}</li>
          </ul>
        </div>
        <div className="card">
          <div className="hd">{t.tryThese}</div>
          <div className="bd" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {t.suggestions.map((s) => (
              <button key={s} className="btn ghost" type="button" onClick={() => ask(s)}>{s}</button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
