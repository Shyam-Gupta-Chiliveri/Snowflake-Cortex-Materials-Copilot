import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createMirror } from '../src/data/mirror.js'
import {
  SUSPENSION_REASON, accountSuspended, discloseSuspension, warehouseDown, withMirrorFallback,
} from '../src/data/fallback.js'

const SUSPENDED = new Error('Your account is suspended due to lack of payment method.')

test('warehouseDown recognises a Snowflake billing suspension', () => {
  assert.equal(warehouseDown(SUSPENDED), true)
  assert.equal(warehouseDown({ message: 'SQL compilation error', cause: SUSPENDED }), true)
  assert.equal(warehouseDown(new Error('network timeout')), false)
  assert.equal(accountSuspended({ reason: 'Snowflake is not configured (local mirror)' }), false)
})

test('fallback serves mirror routes after the account is suspended', async () => {
  const mirror = createMirror()
  const state = { down: false, reason: null }
  const primary = {
    mode: 'snowflake',
    routes: async () => { throw SUSPENDED },
    info: async () => ({ mode: 'snowflake', label: 'Snowflake', account: 'hidden', llm: 'mistral-large2', search: 'Cortex Search' }),
    close: async () => {},
  }
  const repo = withMirrorFallback(primary, mirror, state)
  const routes = await repo.routes()
  const info = await repo.info()
  assert.equal(state.down, true)
  assert.equal(state.reason, SUSPENSION_REASON)
  assert.equal(repo.mode, 'mirror')
  assert.ok(routes.some((r) => r.routeKey === 'V14'))
  assert.ok(routes.some((r) => r.routeKey === 'V6-A'))
  assert.equal(info.llm, 'not called — Snowflake account suspended')
  assert.equal(info.account, undefined)
  await repo.close()
})

test('discloseSuspension states that Cortex cannot be called', () => {
  const body = discloseSuspension({
    answer: '**V14 is recommended.**',
    provider: 'Snowflake Cortex (mocked)',
    model: 'deterministic-composer',
    mode: 'snowflake',
    mocked: true,
  }, { reason: SUSPENSION_REASON })
  assert.match(body.answer, /Snowflake account is suspended, so Cortex cannot be called/)
  assert.match(body.answer, /V14 is recommended/)
  assert.equal(body.snowflakeSuspended, true)
  assert.equal(body.mode, 'mirror')
  assert.match(body.provider, /Snowflake account suspended/)
})
