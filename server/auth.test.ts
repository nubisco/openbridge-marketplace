import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { accordApp, accordSetting, verifyAccordToken } from './auth'

describe('accordSetting', () => {
  it('reads the ACCORD_ name', () => {
    expect(accordSetting('ACCORD_ISSUER', { ACCORD_ISSUER: ' https://auth.nubisco.io ' })).toBe(
      'https://auth.nubisco.io',
    )
  })

  it('falls back to the PLATFORM_ name for one release', () => {
    const env = {
      PLATFORM_ISSUER: 'https://auth.nubisco.io',
      PLATFORM_APP_ID: 'openbridge-marketplace',
      PLATFORM_WEBHOOK_SECRET: 's3cret',
    }
    expect(accordSetting('ACCORD_ISSUER', env)).toBe('https://auth.nubisco.io')
    expect(accordSetting('ACCORD_APP', env)).toBe('openbridge-marketplace')
    expect(accordSetting('ACCORD_WEBHOOK_SECRET', env)).toBe('s3cret')
  })

  it('prefers the new name when both are set', () => {
    expect(accordSetting('ACCORD_APP', { ACCORD_APP: 'new', PLATFORM_APP_ID: 'old' })).toBe('new')
  })

  it('treats an empty value as unset', () => {
    expect(accordSetting('ACCORD_WEBHOOK_SECRET', { ACCORD_WEBHOOK_SECRET: '  ' })).toBeUndefined()
    expect(accordSetting('ACCORD_WEBHOOK_SECRET', { ACCORD_WEBHOOK_SECRET: '', PLATFORM_WEBHOOK_SECRET: 'x' })).toBe(
      'x',
    )
  })
})

describe('accordApp', () => {
  it('keeps the previous default when nothing is configured', () => {
    expect(accordApp({})).toBe('marketplace')
  })
})

describe('verifyAccordToken', () => {
  const saved = process.env.ACCORD_ISSUER
  beforeEach(() => {
    // An issuer nothing answers on: a malformed token must be refused before any fetch.
    process.env.ACCORD_ISSUER = 'http://127.0.0.1:9'
  })
  afterEach(() => {
    if (saved === undefined) delete process.env.ACCORD_ISSUER
    else process.env.ACCORD_ISSUER = saved
  })

  it('refuses a made-up token instead of throwing', async () => {
    for (const token of ['not.a.token', 'a.b.c', '!!!.???.***', 'bnVsbA.bnVsbA.x', 'onlyonepart', '']) {
      await expect(verifyAccordToken(token)).resolves.toBeNull()
    }
  })
})
