import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { Hono } from 'hono'
import { createAccordClient } from '@nubisco/accord-client'
import { registerSignInRoutes } from './signIn'
import { accordClient, verifyAccordToken } from './auth'

// The real library against a stand-in for Accord: a real RSA key, its JWKS, and tokens in
// the shape Accord issues an app sign-in (app, app_id, aud, no token_use).

const ISSUER = 'https://auth.example.test'
const APP = 'openbridge-marketplace'
const REDIRECT = 'https://marketplace.example.test/auth/callback'
const KID = 'test-key'

let privateKey: CryptoKey
let jwk: JsonWebKey
const accepted: string[] = []

function b64url(input: string | ArrayBuffer): string {
  const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : new Uint8Array(input)
  return Buffer.from(bytes).toString('base64url')
}

async function mint(claims: Record<string, unknown>): Promise<string> {
  const now = Math.floor(Date.now() / 1000)
  const header = b64url(JSON.stringify({ alg: 'RS256', kid: KID, typ: 'JWT' }))
  const payload = b64url(
    JSON.stringify({
      iss: ISSUER,
      sub: 'user-1',
      email: 'Person@Example.com',
      name: 'A Person',
      role: 'member',
      app: APP,
      app_id: 'app-uuid',
      aud: APP,
      iat: now,
      exp: now + 3600,
      ...claims,
    }),
  )
  const sig = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    privateKey,
    new TextEncoder().encode(`${header}.${payload}`),
  )
  return `${header}.${payload}.${b64url(sig)}`
}

beforeAll(async () => {
  const pair = await crypto.subtle.generateKey(
    { name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' },
    true,
    ['sign', 'verify'],
  )
  privateKey = pair.privateKey
  jwk = { ...(await crypto.subtle.exportKey('jwk', pair.publicKey)), kid: KID, alg: 'RS256', use: 'sig' } as JsonWebKey
})

const realFetch = globalThis.fetch
beforeEach(() => {
  accepted.length = 0
  globalThis.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input instanceof Request ? input.url : input)
    if (url === `${ISSUER}/.well-known/jwks.json`) return Response.json({ keys: [jwk] })
    if (url === `${ISSUER}/api/auth/accepted`) {
      accepted.push(new Headers(init?.headers).get('authorization') ?? '')
      return new Response(null, { status: 204 })
    }
    return new Response('not found', { status: 404 })
  }) as typeof fetch
})
afterEach(() => {
  globalThis.fetch = realFetch
})

function makeApp(admit = true) {
  const client = createAccordClient({ issuer: ISSUER, app: APP, redirectUri: REDIRECT })
  const app = new Hono()
  const admitted: string[] = []
  registerSignInRoutes(app, {
    client: () => client,
    admit: async (sub) => {
      admitted.push(sub)
      return admit
    },
  })
  return { app, admitted }
}

/** Starts a sign-in and returns the cookie and the state Accord would echo back. */
async function start(app: Hono, query = '?returnTo=%2Fplugins%2Fx%3FpostAuthAction%3Dreview') {
  const res = await app.request(`https://marketplace.example.test/api/auth/accord/start${query}`)
  expect(res.status).toBe(302)
  const location = new URL(res.headers.get('location') ?? '')
  const cookie = (res.headers.get('set-cookie') ?? '').split(';')[0]
  return { res, location, cookie, state: location.searchParams.get('state') ?? '' }
}

function callback(app: Hono, cookie: string, body: Record<string, string>, token?: string) {
  return app.request('https://marketplace.example.test/api/auth/accord/callback', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      cookie,
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  })
}

describe('GET /api/auth/accord/start', () => {
  it("sends the browser to Accord's sign-in with the app, the callback and a state", async () => {
    const { app } = makeApp()
    const { res, location, state } = await start(app)
    expect(`${location.origin}${location.pathname}`).toBe(`${ISSUER}/api/auth/sso`)
    expect(location.searchParams.get('app_id')).toBe(APP)
    expect(location.searchParams.get('redirect_uri')).toBe(REDIRECT)
    expect(state).not.toBe('')
    expect(location.searchParams.has('prompt')).toBe(false)
    const setCookie = res.headers.get('set-cookie') ?? ''
    expect(setCookie).toMatch(/^mp_accord_tx=/)
    expect(setCookie).toMatch(/HttpOnly/)
    expect(setCookie).toMatch(/Secure/)
    expect(setCookie).toMatch(/Path=\/api\/auth\/accord/)
  })

  it('passes the account chooser through and drops any other prompt', async () => {
    const { app } = makeApp()
    expect((await start(app, '?prompt=select_account')).location.searchParams.get('prompt')).toBe('select_account')
    expect((await start(app, '?prompt=none')).location.searchParams.has('prompt')).toBe(false)
  })
})

describe('POST /api/auth/accord/callback', () => {
  it('lets the person in, then tells Accord the token was accepted', async () => {
    const { app, admitted } = makeApp(true)
    const { cookie, state } = await start(app)
    const token = await mint({})
    const res = await callback(app, cookie, { state }, token)
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ok: true, returnTo: '/plugins/x?postAuthAction=review' })
    expect(admitted).toEqual(['user-1'])
    expect(accepted).toEqual([`Bearer ${token}`])
  })

  it("keeps the marketplace's own refusal on its page, and never confirms it to Accord", async () => {
    const { app } = makeApp(false)
    const { cookie, state } = await start(app)
    const res = await callback(app, cookie, { state }, await mint({}))
    expect(res.status).toBe(403)
    expect((await res.json()).error).toBe('account_disabled')
    expect(accepted).toEqual([])
  })

  it("sends a refusal from Accord to Accord's page, with a way back to the account chooser", async () => {
    const { app } = makeApp()
    const { cookie, state } = await start(app)
    const res = await callback(app, cookie, { state, error: 'not_a_member' })
    const { redirect } = (await res.json()) as { redirect: string }
    const page = new URL(redirect)
    expect(`${page.origin}${page.pathname}`).toBe(`${ISSUER}/no-access`)
    expect(page.searchParams.get('reason')).toBe('not_a_member')
    const retry = new URL(page.searchParams.get('retry') ?? '')
    expect(`${retry.origin}${retry.pathname}`).toBe('https://marketplace.example.test/api/auth/accord/start')
    expect(retry.searchParams.get('prompt')).toBe('select_account')
    expect(accepted).toEqual([])
  })

  it('refuses a state that does not match the sign-in it started', async () => {
    const { app, admitted } = makeApp()
    const { cookie } = await start(app)
    const res = await callback(app, cookie, { state: 'someone-elses' }, await mint({}))
    expect(res.status).toBe(400)
    expect((await res.json()).error).toBe('state_mismatch')
    expect(admitted).toEqual([])
  })

  it('refuses a callback with no sign-in cookie', async () => {
    const { app } = makeApp()
    const { state } = await start(app)
    const res = await callback(app, '', { state }, await mint({}))
    expect(res.status).toBe(400)
    expect(accepted).toEqual([])
  })

  it('refuses a token for another app, and a machine token', async () => {
    for (const claims of [
      { app: 'another-app', aud: 'another-app' },
      { gty: 'client_credentials', sub: 'client-1', client_id: 'client-1' },
    ]) {
      const { app, admitted } = makeApp()
      const { cookie, state } = await start(app)
      const res = await callback(app, cookie, { state }, await mint(claims))
      expect(res.status).toBe(400)
      expect(admitted).toEqual([])
    }
    expect(accepted).toEqual([])
  })
})

describe('verifyAccordToken', () => {
  const saved = { ...process.env }
  beforeEach(() => {
    process.env.ACCORD_ISSUER = ISSUER
    process.env.ACCORD_APP = APP
  })
  afterEach(() => {
    process.env = { ...saved }
  })

  it('turns a valid sign-in token into the poster the server uses', async () => {
    expect(accordClient()?.config.redirectUri).toBe('https://marketplace.openbridge.nubisco.io/auth/callback')
    const payload = await verifyAccordToken(await mint({}))
    expect(payload).toMatchObject({ sub: 'user-1', email: 'person@example.com', display: 'A Person', app: APP })
  })

  it('refuses an expired token, a wrong issuer and a token for another app', async () => {
    const now = Math.floor(Date.now() / 1000)
    for (const claims of [
      { exp: now - 3600, iat: now - 7200 },
      { iss: 'https://evil.example.test' },
      { app: 'another-app', aud: 'another-app' },
    ]) {
      expect(await verifyAccordToken(await mint(claims))).toBeNull()
    }
  })
})
