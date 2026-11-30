import React, { useEffect, useState } from 'react'
import { get, post } from '../lib.js'
import { statusLabel, useI18n } from '../i18n.jsx'

const STUB_MESSAGE = 'ServiceNow is not configured. This is the incident that would be opened.'

export default function ServiceNow() {
  const { t } = useI18n()
  const [an, setAn] = useState(null)
  const [ncrId, setNcrId] = useState('NCR-2026-012')
  const [preview, setPreview] = useState(null)
  const [result, setResult] = useState(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState(null)

  useEffect(() => {
    get('/anomalies').then((d) => {
      setAn(d)
      const first = d.openNcrs[0]?.ncrId || d.ncrs[0]?.ncrId
      if (first) setNcrId(first)
    }).catch((e) => setErr(e.message))
  }, [])

  useEffect(() => {
    if (!ncrId) return
    get(`/servicenow?ncr=${encodeURIComponent(ncrId)}`).then((d) => setPreview(d.preview)).catch((e) => setErr(e.message))
  }, [ncrId])

  async function create() {
    setBusy(true); setResult(null)
    try { setResult(await post('/servicenow', { ncrId })) } catch (e) { setErr(e.message) }
    setBusy(false)
  }

  if (err && !an) return <div className="card err">{err}</div>
  const ncrs = an ? [...an.openNcrs, ...an.closedNcrs] : []
  const message = result
    ? (result.created ? t.incidentOpened : (result.message === STUB_MESSAGE || result.stub ? t.snStub : (result.message || result.warning || result.error || '')))
    : ''

  return (
    <>
      <div className="hero">
        <div className="eyebrow">{t.snEyebrow}</div>
        <h2>{t.snTitle}</h2>
        <p>{t.snBody}</p>
      </div>
      <div className="grid g2" style={{ marginTop: 16 }}>
        <div className="card">
          <div className="hd">{t.chooseNcr}</div>
          <div className="bd">
            <label className="muted">{t.thNcr}
              <select value={ncrId} onChange={(e) => setNcrId(e.target.value)} style={{ display: 'block', width: '100%', marginTop: 6, background: 'var(--surface2)', color: 'var(--text)', border: '1px solid var(--line2)', borderRadius: 9, padding: '8px 10px' }}>
                {ncrs.map((n) => <option key={n.ncrId} value={n.ncrId}>{n.ncrId} · {n.routeKey} · {statusLabel(n.status, t)}</option>)}
              </select>
            </label>
            <p className="muted" style={{ marginTop: 12 }}>{preview?.ncr?.description}</p>
            <button className="btn" type="button" disabled={busy || !preview} onClick={create}>
              {busy ? t.sending : t.createStub}
            </button>
          </div>
        </div>
        <div className="card">
          <div className="hd">{t.payloadTitle}</div>
          {preview ? <pre>{JSON.stringify(preview.payload, null, 2)}</pre> : <p className="muted bd">{t.selectNcr}</p>}
          {result ? (
            <div className="bd">
              <span className={`chip ${result.created ? 'pos' : 'crit'}`}>{result.created ? t.created : t.stubNotSent}</span>
              {result.payload?.number ? <span className="chip ghost">{result.payload.number}</span> : null}
              <p className="muted">{message}</p>
            </div>
          ) : null}
        </div>
      </div>
    </>
  )
}
