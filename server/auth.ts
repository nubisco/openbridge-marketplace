import { createHash } from 'crypto'
import { createAccordClient, type AccordClaims, type AccordClient } from '@nubisco/accord-client'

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

// ── Accord's sign-in library ──────────────────────────────────────────────────
// Every token check goes through @nubisco/accord-client (workspace AGENTS.md, "How to
// adopt the shared sign-in library"): RS256 against Accord's key ring, the exact issuer,
// expiry, issued to this app, and a person's sign-in token rather than a machine's.

/**
 * Where Accord sends the browser back after a sign-in. It must be one of the app's
 * registered redirect URIs in Accord, so it is configuration, and the default is the
 * production registration.
 */
const DEFAULT_REDIRECT_URI = 'https://marketplace.openbridge.nubisco.io/auth/callback'

export function accordRedirectUri(env: Env = process.env): string {
  return env.ACCORD_REDIRECT_URI?.trim() || DEFAULT_REDIRECT_URI
}

let _client: { key: string; client: AccordClient } | null = null

/**
 * The marketplace's Accord client, or null when no issuer is configured (sign-in off).
 * One per configuration, so its cached key ring is shared by every request.
 */
export function accordClient(env: Env = process.env): AccordClient | null {
  const issuer = accordSetting('ACCORD_ISSUER', env)
  if (!issuer) return null
  // Where the browser signs in. The same host as the issuer unless configured.
  const authOrigin = env.ACCORD_AUTH_ORIGIN?.trim() || issuer
  const app = accordApp(env)
  const redirectUri = accordRedirectUri(env)
  const key = [issuer, authOrigin, app, redirectUri].join('\n')
  if (_client?.key !== key) {
    _client = { key, client: createAccordClient({ issuer, authOrigin, app, redirectUri }) }
  }
  return _client.client
}

/**
 * The claims of a verified sign-in, in the shape the rest of the server uses.
 * - sub: Accord's account id, which owns everything the person posts (never exposed)
 * - emailHash: SHA-256 of the email, for claiming rows written before sub was stored (never exposed)
 * - display: the account's name, or the username portion of the email
 */
export function toAuthPayload(claims: AccordClaims, app: string): AuthPayload | null {
  if (typeof claims.email !== 'string' || !claims.email) return null
  const email = claims.email.toLowerCase().trim()
  const display =
    typeof claims.name === 'string' && claims.name.trim().length > 0 ? claims.name.trim() : email.split('@')[0]

  return {
    sub: claims.sub,
    emailHash: hashValue(email),
    email,
    display,
    role: typeof claims.role === 'string' ? claims.role : '',
    app: typeof claims.app === 'string' ? claims.app : app,
    iat: typeof claims.iat === 'number' ? claims.iat : undefined,
  }
}

/**
 * Verify an Accord token sent as a bearer. Null for anything that is not a valid sign-in
 * token for this app, including a made-up one: a refusal (401), never an exception (500).
 */
export async function verifyAccordToken(token: string): Promise<AuthPayload | null> {
  const client = accordClient()
  if (!client || !token) return null
  try {
    return toAuthPayload(await client.verify(token), client.config.app)
  } catch {
    return null
  }
}
