import { createHash } from 'crypto'

// ── Constants ──────────────────────────────────────────────────────────────────

export function hashValue(value: string): string {
  return createHash('sha256').update(value).digest('hex')
}

export interface AuthPayload {
  /** Accord's account id. Stable when the person changes their email address, and what owns a post. */
  sub: string
  /**
   * SHA-256 of the lower-cased email address. Only used to recognise rows written
   * before posts carried a sub, so their author can claim them. Never decides
   * ownership of a row that already has a sub.
   */
  emailHash: string
  email: string
  display: string
  role: string
  app: string
  /** When Accord issued the token, in seconds. Compared with when Accord disabled the account. */
  iat?: number
}

// ── In-memory rate limiter ─────────────────────────────────────────────────────
// Suitable for single-instance NAS deployment. Replace with Redis/KV for multi-instance.

const buckets = new Map<string, number[]>()

/** Returns true if the request is allowed, false if limit exceeded. */
export function rateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now()
  const timestamps = (buckets.get(key) ?? []).filter((t) => now - t < windowMs)
  if (timestamps.length >= maxRequests) return false
  timestamps.push(now)
  buckets.set(key, timestamps)
  return true
}

// Clean up stale buckets every 5 minutes to prevent memory growth
setInterval(
  () => {
    const now = Date.now()
    for (const [key, timestamps] of buckets) {
      const fresh = timestamps.filter((t) => now - t < 60 * 60 * 1000)
      if (fresh.length === 0) buckets.delete(key)
      else buckets.set(key, fresh)
    }
  },
  5 * 60 * 1000,
)

// ── Accord settings ────────────────────────────────────────────────────────────

type Env = Record<string, string | undefined>

/**
 * Every Accord setting, by its name and the name it had before Accord replaced
 * Platform (2026-10-28). The old name is read for one release so a deployment
 * whose environment still carries it keeps working, and is then removed.
 */
const LEGACY_NAMES = {
  ACCORD_ISSUER: 'PLATFORM_ISSUER',
  ACCORD_APP: 'PLATFORM_APP_ID',
  ACCORD_WEBHOOK_SECRET: 'PLATFORM_WEBHOOK_SECRET',
} as const

export type AccordSetting = keyof typeof LEGACY_NAMES

/** One Accord setting, trimmed, or undefined when unset or empty. The new name wins. */
export function accordSetting(name: AccordSetting, env: Env = process.env): string | undefined {
  const value = env[name]?.trim() || env[LEGACY_NAMES[name]]?.trim()
  return value || undefined
}

/** The marketplace's app slug in Accord, which every token must name. */
export function accordApp(env: Env = process.env): string {
  return accordSetting('ACCORD_APP', env) ?? 'marketplace'
}

// ── Accord JWT verification (inline, no external deps) ────────────────────────

function _b64urlDecode(s: string): ArrayBuffer {
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/')
  const pad = (4 - (b64.length % 4)) % 4
  return Uint8Array.from(atob(b64 + '='.repeat(pad)), (c) => c.charCodeAt(0)).buffer as ArrayBuffer
}

/**
 * A JWT segment as JSON, or null when it is not base64url or not JSON. A token
 * someone made up must be a refusal (401), never an exception (500).
 */
function _decodeJson(segment: string): unknown {
  try {
    const value: unknown = JSON.parse(new TextDecoder().decode(new Uint8Array(_b64urlDecode(segment))))
    return value && typeof value === 'object' ? value : null
  } catch {
    return null
  }
}

let _jwksCache: { keys: Array<JsonWebKey & { kid: string }> } | null = null
let _jwksCacheAt = 0
const _JWKS_TTL_MS = 5 * 60 * 1000

async function _fetchJwks(issuer: string): Promise<{ keys: Array<JsonWebKey & { kid: string }> } | null> {
  const now = Date.now()
  if (_jwksCache && now - _jwksCacheAt < _JWKS_TTL_MS) return _jwksCache
  try {
    const res = await fetch(`${issuer}/.well-known/jwks.json`)
    if (!res.ok) return null
    _jwksCache = (await res.json()) as { keys: Array<JsonWebKey & { kid: string }> }
    _jwksCacheAt = now
    return _jwksCache
  } catch {
    return null
  }
}

async function _verifyAccordJwt(
  token: string,
  issuer: string,
): Promise<{
  email: string
  sub: string
  exp: number
  iss: string
  app: string
  role: string
  name?: string | null
  iat?: number
} | null> {
  const parts = token.split('.')
  if (parts.length !== 3) return null
  const [h, p, s] = parts as [string, string, string]
  const header = _decodeJson(h) as { alg?: unknown; kid?: unknown } | null
  if (!header || header.alg !== 'RS256' || typeof header.kid !== 'string' || !header.kid) return null
  const jwks = await _fetchJwks(issuer)
  if (!jwks) return null
  const jwk = jwks.keys.find((k) => k.kid === header.kid)
  if (!jwk) return null
  let key: CryptoKey
  try {
    key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify'])
  } catch {
    return null
  }
  const valid = await crypto.subtle.verify(
    'RSASSA-PKCS1-v1_5',
    key,
    _b64urlDecode(s),
    new TextEncoder().encode(`${h}.${p}`),
  )
  if (!valid) return null
  const claims = _decodeJson(p) as {
    email: string
    sub: string
    exp: number
    iss: string
    app: string
    role: string
    name?: string | null
    iat?: number
  } | null
  if (
    !claims ||
    typeof claims.email !== 'string' ||
    typeof claims.sub !== 'string' ||
    claims.sub.length === 0 ||
    typeof claims.app !== 'string' ||
    typeof claims.role !== 'string' ||
    claims.exp < Math.floor(Date.now() / 1000) ||
    claims.iss !== issuer
  ) {
    return null
  }
  return claims
}

/**
 * Verify an Accord JWT and return an AuthPayload compatible with the
 * existing local auth format.
 * - sub: Accord's account id, which owns everything the person posts (never exposed)
 * - emailHash: SHA-256 of the email, for claiming rows written before sub was stored (never exposed)
 * - display: the account's name, or the username portion of the email
 */
export async function verifyAccordToken(token: string): Promise<AuthPayload | null> {
  const issuer = accordSetting('ACCORD_ISSUER')
  if (!issuer) return null

  const expectedApp = accordApp()
  const claims = await _verifyAccordJwt(token, issuer)
  if (!claims) return null

  if (claims.app !== expectedApp) return null

  const email = claims.email.toLowerCase().trim()
  const display =
    typeof claims.name === 'string' && claims.name.trim().length > 0 ? claims.name.trim() : email.split('@')[0]

  return {
    sub: claims.sub,
    emailHash: hashValue(email),
    email,
    display,
    role: claims.role,
    app: claims.app,
    iat: typeof claims.iat === 'number' ? claims.iat : undefined,
  }
}
