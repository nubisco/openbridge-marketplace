import { randomBytes } from 'crypto'
import type { Hono } from 'hono'
import { deleteCookie, getCookie, setCookie } from 'hono/cookie'
import { openTransaction, sealTransaction, type AccordClient } from '@nubisco/accord-client'

// Signing in through Accord with @nubisco/accord-client.
//
// The marketplace keeps no session of its own: the browser holds the Accord token and sends
// it with every write. So the sign-in stays a browser flow, and this server only does the
// parts that must not live in the page:
//
// 1. GET /api/auth/accord/start builds Accord's sign-in address with the library and keeps
//    the transaction (its state and where to return) in a sealed, httpOnly cookie.
// 2. Accord sends the browser to /auth/callback, the address registered in Accord. The page
//    takes the token off the URL (src/auth/accordCallback.ts) and posts it here, to
//    POST /api/auth/accord/callback, which checks the state against the cookie, verifies the
//    token, and lets the person in unless the marketplace has turned their account off
//    (server/accord.ts). Only then does it tell Accord the token was accepted, which is what
//    lets Accord remember "Continue as" (decision 23).
//
// Refusals: one from Accord (not a member, a domain it does not allow) goes to Accord's own
// page, with "Use another account" back to the start here. One the marketplace makes itself
// (an account it turned off) keeps the marketplace's own page.

const TX_COOKIE = 'mp_accord_tx'
const TX_PATH = '/api/auth/accord'
const TX_MAX_AGE_SEC = 600

/**
 * Seals the sign-in cookie. A fresh one per process: the marketplace runs as one instance,
 * and a restart only means a sign-in that was half way through starts again.
 */
const TX_SECRET = randomBytes(32).toString('hex')

export interface SignInDeps {
  client: () => AccordClient | null
  /** The marketplace's own admission: false when it turned this account off. */
  admit: (sub: string, iat: number | undefined) => Promise<boolean>
}

/** The prompts a caller may ask for. Anything else is dropped. */
const PROMPTS = new Set(['login', 'select_account'])

export function registerSignInRoutes(app: Hono, deps: SignInDeps): void {
  app.get(`${TX_PATH}/start`, async (c) => {
    const client = deps.client()
    if (!client) return c.json({ error: 'sign_in_not_configured' }, 503)

    const prompt = c.req.query('prompt')
    const { url, transaction } = await client.beginSignIn({
      // The library keeps only a same-site path, so this cannot send anyone elsewhere.
      returnTo: c.req.query('returnTo'),
      ...(prompt && PROMPTS.has(prompt) ? { prompt: prompt as 'login' | 'select_account' } : {}),
    })
    setCookie(c, TX_COOKIE, await sealTransaction(transaction, TX_SECRET), {
      path: TX_PATH,
      httpOnly: true,
      secure: new URL(client.config.redirectUri).protocol === 'https:',
      sameSite: 'Lax',
      maxAge: TX_MAX_AGE_SEC,
    })
    return c.redirect(url, 302)
  })

  app.post(`${TX_PATH}/callback`, async (c) => {
    const client = deps.client()
    if (!client) return c.json({ error: 'sign_in_not_configured' }, 503)

    const sealed = getCookie(c, TX_COOKIE)
    // One use: whatever happens next, this sign-in is over.
    deleteCookie(c, TX_COOKIE, { path: TX_PATH })
    const transaction = await openTransaction(sealed, TX_SECRET, TX_MAX_AGE_SEC)

    const body = (await c.req.json().catch(() => ({}))) as Record<string, unknown>
    const auth = c.req.header('Authorization') ?? ''
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : ''

    // The callback as Accord sent it, rebuilt from what the page took off its URL.
    const callback = new URL(client.config.redirectUri)
    for (const name of ['state', 'error', 'error_description'] as const) {
      const value = body[name]
      if (typeof value === 'string' && value) callback.searchParams.set(name, value)
    }
    if (token) callback.searchParams.set('token', token)

    const result = await client.completeSignIn(callback, transaction)
    const returnTo = transaction?.returnTo

    switch (result.kind) {
      case 'signed_in': {
        if (!(await deps.admit(result.claims.sub, result.claims.iat))) {
          return c.json({ error: 'account_disabled', returnTo }, 403)
        }
        await client.confirmAccepted(result.token)
        return c.json({ ok: true, returnTo: result.returnTo ?? null })
      }
      case 'refused': {
        const retryUrl = new URL(`${TX_PATH}/start`, client.config.redirectUri)
        retryUrl.searchParams.set('prompt', 'select_account')
        if (returnTo) retryUrl.searchParams.set('returnTo', returnTo)
        return c.json({ redirect: client.accessPageUrl(result.error, { retryUrl: retryUrl.toString() }) })
      }
      case 'needs_interaction': {
        const again = new URL(`${TX_PATH}/start`, client.config.redirectUri)
        if (returnTo) again.searchParams.set('returnTo', returnTo)
        return c.json({ redirect: `${again.pathname}${again.search}` })
      }
      case 'organization_selection_required':
        return c.json({ error: 'organization_selection_required', returnTo }, 400)
      default:
        return c.json({ error: result.error, returnTo }, 400)
    }
  })
}
