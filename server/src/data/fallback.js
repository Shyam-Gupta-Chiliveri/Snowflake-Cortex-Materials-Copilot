// When the Snowflake account cannot run a query, serve the local mirror of the
// same data products. The suspension stays visible; the copilot still answers.

const METHODS = [
  'info', 'routes', 'factors', 'correlations', 'tempering', 'dataQuality', 'sem',
  'ncrs', 'anomalies', 'documents', 'search', 'complete', 'ml', 'predict', 'pipeline',
]

export const SUSPENSION_REASON = 'The Snowflake account is suspended, so Cortex cannot be called. This answer uses the local mirror of the warehouse notes and demo data.'

export function errorText(err) {
  const parts = []
  const seen = new Set()
  let cur = err
  while (cur && !seen.has(cur) && parts.length < 6) {
    seen.add(cur)
    if (typeof cur === 'string') { parts.push(cur); break }
    if (cur.message) parts.push(String(cur.message))
    if (cur.data?.message) parts.push(String(cur.data.message))
    cur = cur.cause || cur.originalError || null
  }
  return parts.join(' ')
}

export function warehouseDown(err) {
  return /suspended|payment method|free trial has ended|account .* locked|authentication token has expired|JWT token is invalid/i.test(errorText(err))
}

export function accountSuspended(state) {
  return /suspended/i.test(state?.reason || '')
}

export function discloseSuspension(body, state) {
  if (!body || !accountSuspended(state)) return body
  if (!/account is suspended/i.test(body.answer || '')) {
    body.answer = `**${SUSPENSION_REASON}**\n\n${body.answer || ''}`.trim()
  }
  body.snowflakeSuspended = true
  body.mocked = true
  body.mode = 'mirror'
  if (body.provider !== 'Critic') {
    body.provider = 'Deterministic composer (Snowflake account suspended)'
    body.model = 'rules'
  }
  return body
}

function markSuspended(state) {
  state.down = true
  state.reason = SUSPENSION_REASON
}

export function withMirrorFallback(primary, mirror, state) {
  const repo = {
    get mode() { return state.down ? 'mirror' : primary.mode },
    close: () => primary.close?.(),
  }
  for (const name of METHODS) {
    repo[name] = async (...args) => {
      if (state.down) return mirror[name](...args)
      try {
        return await primary[name](...args)
      } catch (err) {
        if (!warehouseDown(err)) throw err
        markSuspended(state)
        return mirror[name](...args)
      }
    }
  }
  const readInfo = repo.info
  repo.info = async (...args) => {
    const info = await readInfo(...args)
    if (!accountSuspended(state)) return info
    return {
      ...info,
      mode: 'mirror',
      label: 'Local mirror of the warehouse notes and demo data',
      llm: 'not called — Snowflake account suspended',
      search: 'BM25 (local mirror)',
    }
  }
  return repo
}
