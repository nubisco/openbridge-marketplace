// The sign-in request in flight: the nonce Accord must echo back as `state`,
// and where to return afterwards. Kept in sessionStorage for one tab.

export interface SignInState {
  nonce: string
  returnTo: string
}

const KEY = 'marketplace_sign_in_state'

/**
 * The key this had before Accord replaced Platform. Read for one release, so a
 * sign-in started on the old build still completes on the new one, then removed.
 */
const LEGACY_KEY = 'marketplace_platform_state'

export function writeSignInState(state: SignInState): void {
  sessionStorage.setItem(KEY, JSON.stringify(state))
  sessionStorage.removeItem(LEGACY_KEY)
}

export function readSignInState(): SignInState | null {
  const raw = sessionStorage.getItem(KEY) ?? sessionStorage.getItem(LEGACY_KEY)
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as Partial<SignInState> | null
    if (!parsed || typeof parsed.nonce !== 'string') return null
    return { nonce: parsed.nonce, returnTo: typeof parsed.returnTo === 'string' ? parsed.returnTo : '' }
  } catch {
    return null
  }
}

export function clearSignInState(): void {
  sessionStorage.removeItem(KEY)
  sessionStorage.removeItem(LEGACY_KEY)
}
