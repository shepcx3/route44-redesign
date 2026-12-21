/**
 * Fixed-window rate limiting for the inquiry endpoint.
 *
 * - With UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN: counts live in
 *   Upstash Redis (REST API via plain fetch), shared by every instance.
 * - Otherwise, or while Redis is unreachable: counts live in this process's
 *   memory. That is PER INSTANCE ONLY — each serverless instance / `next start`
 *   process keeps its own counts — which is fine for local dev and tests but
 *   weaker on multi-instance hosting.
 *
 * Buckets are keyed by SHA-256(namespace + key) via Web Crypto, so raw IP
 * addresses are never stored; entries expire with their window.
 */
import 'server-only'

import { describeError, warnOnce } from './config'

export interface RateLimitResult {
  allowed: boolean
  /** Requests left in the current window. */
  remaining: number
  /** Seconds until a blocked caller may retry (0 when allowed). */
  retryAfterSeconds: number
  /** Configured maximum per window. */
  limit: number
  /** Seconds until the current window resets. */
  resetSeconds: number
}

const DEFAULT_MAX = 5
const DEFAULT_WINDOW_SECONDS = 600
const KEY_PREFIX = 'route44:contact:rl:'
const REDIS_TIMEOUT_MS = 1_500
/** After a Redis failure, use memory for this long before trying Redis again. */
const REDIS_COOLDOWN_MS = 30_000
const MEMORY_MAX_BUCKETS = 10_000
const MEMORY_SWEEP_INTERVAL_MS = 60_000

/* -------------------------------------------------------------------------- */
/* Configuration                                                              */
/* -------------------------------------------------------------------------- */

function readPositiveInt(name: string, fallback: number, ceiling: number): number {
  const raw = process.env[name]?.trim()
  if (!raw) return fallback
  const value = Number(raw)
  if (Number.isInteger(value) && value > 0 && value <= ceiling) return value
  warnOnce(`rate-limit-${name}`, `[contact] Ignoring invalid ${name}="${raw}"; using ${fallback}.`)
  return fallback
}

function getLimits(): { max: number; windowSeconds: number } {
  return {
    max: readPositiveInt('CONTACT_RATE_LIMIT_MAX', DEFAULT_MAX, 100_000),
    windowSeconds: readPositiveInt('CONTACT_RATE_LIMIT_WINDOW_SECONDS', DEFAULT_WINDOW_SECONDS, 7 * 24 * 60 * 60),
  }
}

interface UpstashConfig {
  url: string
  token: string
}

function getUpstashConfig(): UpstashConfig | null {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim()
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim()
  if (!url || !token) return null
  return { url: url.replace(/\/+$/, ''), token }
}

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

async function hashKey(key: string): Promise<string> {
  const bytes = new TextEncoder().encode(`route44-contact:${key}`)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  const hex = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
  return `${KEY_PREFIX}${hex}`
}

function toResult(count: number, max: number, resetSeconds: number): RateLimitResult {
  const allowed = count <= max
  const reset = Math.max(1, Math.ceil(resetSeconds))
  return {
    allowed,
    remaining: Math.max(0, max - count),
    retryAfterSeconds: allowed ? 0 : reset,
    limit: max,
    resetSeconds: reset,
  }
}

/* -------------------------------------------------------------------------- */
/* In-memory store (per instance)                                             */
/* -------------------------------------------------------------------------- */

interface MemoryBucket {
  count: number
  resetAt: number
}

const memoryBuckets = new Map<string, MemoryBucket>()
let lastSweepAt = 0

function sweepMemory(now: number): void {
  if (now - lastSweepAt < MEMORY_SWEEP_INTERVAL_MS && memoryBuckets.size <= MEMORY_MAX_BUCKETS) return
  lastSweepAt = now
  for (const [id, bucket] of memoryBuckets) {
    if (bucket.resetAt <= now) memoryBuckets.delete(id)
  }
  // Hard cap under abuse: drop the oldest windows first (Maps iterate in insertion order).
  let excess = memoryBuckets.size - MEMORY_MAX_BUCKETS
  for (const id of memoryBuckets.keys()) {
    if (excess <= 0) break
    memoryBuckets.delete(id)
    excess -= 1
  }
}

function hitMemory(id: string, max: number, windowSeconds: number, now: number): RateLimitResult {
  sweepMemory(now)
  let bucket = memoryBuckets.get(id)
  if (!bucket || bucket.resetAt <= now) {
    memoryBuckets.delete(id) // re-insert so iteration order tracks window age
    bucket = { count: 0, resetAt: now + windowSeconds * 1000 }
    memoryBuckets.set(id, bucket)
  }
  bucket.count += 1
  return toResult(bucket.count, max, (bucket.resetAt - now) / 1000)
}

/* -------------------------------------------------------------------------- */
/* Upstash Redis store (shared)                                               */
/* -------------------------------------------------------------------------- */

let redisRetryAt = 0

type RedisCommand = (string | number)[]

/** Runs commands through Upstash's `/pipeline` endpoint and returns each command's result. */
async function redisPipeline(config: UpstashConfig, commands: RedisCommand[]): Promise<unknown[]> {
  const response = await fetch(`${config.url}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${config.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(commands),
    cache: 'no-store',
    signal: AbortSignal.timeout(REDIS_TIMEOUT_MS),
  })
  if (!response.ok) throw new Error(`Upstash responded with HTTP ${response.status}`)
  const payload: unknown = await response.json()
  if (!Array.isArray(payload) || payload.length !== commands.length) {
    throw new Error('Unexpected Upstash pipeline response')
  }
  return payload.map((entry: unknown) => {
    if (typeof entry === 'object' && entry !== null && 'result' in entry) return entry.result
    return undefined // per-command error ({ error: "..." })
  })
}

async function hitRedis(config: UpstashConfig, id: string, max: number, windowSeconds: number) {
  // INCR then EXPIRE … NX: the first hit of a window starts the clock, later hits keep it.
  // Any key that somehow lacks a TTL gets one on its next hit, so no key lives forever.
  const [count, , ttl] = await redisPipeline(config, [
    ['INCR', id],
    ['EXPIRE', id, windowSeconds, 'NX'],
    ['TTL', id],
  ])
  if (typeof count !== 'number') throw new Error('Unexpected INCR result from Upstash')

  let resetSeconds = typeof ttl === 'number' && ttl > 0 ? ttl : windowSeconds
  if (typeof ttl !== 'number' || ttl === -1) {
    // EXPIRE NX unsupported or failed: set the TTL unconditionally.
    await redisPipeline(config, [['EXPIRE', id, windowSeconds]])
    resetSeconds = windowSeconds
  }
  return toResult(count, max, resetSeconds)
}

/* -------------------------------------------------------------------------- */
/* Public API                                                                 */
/* -------------------------------------------------------------------------- */

/**
 * Counts one request for `key` (e.g. the client IP) and reports whether it is
 * allowed: CONTACT_RATE_LIMIT_MAX requests (default 5) per
 * CONTACT_RATE_LIMIT_WINDOW_SECONDS (default 600). Never throws: Redis problems
 * fall back to the in-memory store with a warning.
 */
export async function rateLimit(key: string): Promise<RateLimitResult> {
  const { max, windowSeconds } = getLimits()
  const id = await hashKey(key)
  const upstash = getUpstashConfig()

  if (upstash && Date.now() >= redisRetryAt) {
    try {
      return await hitRedis(upstash, id, max, windowSeconds)
    } catch (error) {
      redisRetryAt = Date.now() + REDIS_COOLDOWN_MS
      console.warn(
        `[contact] Upstash rate limiting unavailable (${describeError(error)}); using in-memory limits for ${REDIS_COOLDOWN_MS / 1000}s.`,
      )
    }
  }

  return hitMemory(id, max, windowSeconds, Date.now())
}
