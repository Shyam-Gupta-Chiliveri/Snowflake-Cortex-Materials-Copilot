import { hasSnowflake } from '../config.js'
import { createMirror } from './mirror.js'
import { SUSPENSION_REASON, errorText, warehouseDown, withMirrorFallback } from './fallback.js'

// Snowflake when configured and reachable, otherwise the local mirror. If the
// account is suspended after startup, later queries switch to the mirror too.
export async function createRepo(cfg) {
  const mirror = createMirror()
  const state = { down: false, reason: null }
  if (!hasSnowflake(cfg)) {
    state.reason = 'Snowflake is not configured (local mirror)'
    return { repo: mirror, mirror, state }
  }
  try {
    const { createSnowflake } = await import('./snowflake.js')
    const live = await createSnowflake(cfg)
    return { repo: withMirrorFallback(live, mirror, state), mirror, state }
  } catch (e) {
    state.down = true
    state.reason = warehouseDown(e)
      ? SUSPENSION_REASON
      : `Snowflake not reachable, serving the local mirror: ${errorText(e).slice(0, 160)}`
    const dead = { mode: 'snowflake', close: async () => {} }
    return { repo: withMirrorFallback(dead, mirror, state), mirror, state }
  }
}
