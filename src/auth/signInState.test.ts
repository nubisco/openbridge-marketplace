import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { clearSignInState, readSignInState, writeSignInState } from './signInState'

/** A Map-backed sessionStorage, so the test runs without a DOM. */
function fakeStorage() {
  const store = new Map<string, string>()
  return {
    store,
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  }
}

let storage: ReturnType<typeof fakeStorage>

beforeEach(() => {
  storage = fakeStorage()
  ;(globalThis as unknown as { sessionStorage: unknown }).sessionStorage = storage
})

afterEach(() => {
  delete (globalThis as unknown as { sessionStorage?: unknown }).sessionStorage
})

describe('sign-in state', () => {
  it('round-trips under the new key', () => {
    writeSignInState({ nonce: 'n1', returnTo: '/plugins/x' })
    expect(storage.store.has('marketplace_sign_in_state')).toBe(true)
    expect(readSignInState()).toEqual({ nonce: 'n1', returnTo: '/plugins/x' })
  })

  it('still reads a sign-in started on the previous build', () => {
    storage.setItem('marketplace_platform_state', JSON.stringify({ nonce: 'old', returnTo: '/' }))
    expect(readSignInState()).toEqual({ nonce: 'old', returnTo: '/' })
  })

  it('clears both keys', () => {
    storage.setItem('marketplace_platform_state', '{}')
    writeSignInState({ nonce: 'n', returnTo: '/' })
    storage.setItem('marketplace_platform_state', '{}')
    clearSignInState()
    expect(storage.store.size).toBe(0)
  })

  it('ignores a malformed entry', () => {
    storage.setItem('marketplace_sign_in_state', 'not json')
    expect(readSignInState()).toBeNull()
  })
})
