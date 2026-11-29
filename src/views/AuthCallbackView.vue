<template>
  <div class="auth-callback">
    <div class="auth-card">
      <h1 class="auth-title">Signing you in</h1>
      <p v-if="loading" class="auth-copy">Finalizing your marketplace session with your Nubisco account.</p>
      <p v-else class="auth-copy">{{ message }}</p>
      <div class="auth-actions">
        <NbButton v-if="showRetry" variant="primary" @click="retryLogin">Try again</NbButton>
        <NbButton v-if="!loading" variant="ghost" @click="goHome">Back to marketplace</NbButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { takeAccordCallbackToken } from '@/auth/accordCallback'

const route = useRoute()
const router = useRouter()

const loading = ref(true)
const showRetry = ref(false)
const message = ref('')
// Where the sign-in meant to land, when the server still knows it.
const returnTo = ref('')

function retryLogin() {
  const start = new URL('/api/auth/accord/start', window.location.origin)
  start.searchParams.set('prompt', 'select_account')
  if (returnTo.value) start.searchParams.set('returnTo', returnTo.value)
  window.location.assign(start.pathname + start.search)
}

function goHome() {
  router.replace('/')
}

function query(name: string): string {
  const value = route.query[name]
  return typeof value === 'string' ? value : ''
}

onMounted(async () => {
  // The token never reaches route.query: it is taken off the URL at module load
  // (see @/auth/accordCallback) so it cannot leak into history, the Referer
  // header, access logs or analytics.
  const token = takeAccordCallbackToken()

  // The server checks the state against its sign-in cookie, verifies the token
  // with Accord's library and lets the person in (server/signIn.ts).
  let status = 0
  let body: { ok?: boolean; returnTo?: string | null; redirect?: string; error?: string }
  try {
    const res = await fetch('/api/auth/accord/callback', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        state: query('state'),
        error: query('error'),
        error_description: query('error_description'),
      }),
    })
    status = res.status
    body = await res.json().catch(() => ({}))
  } catch {
    body = { error: 'network' }
  }

  // Accord's own page for a refusal it made, or a fresh start.
  if (body.redirect) {
    window.location.assign(body.redirect)
    return
  }

  if (status === 200 && body.ok && token) {
    sessionStorage.setItem('marketplace_token', token)
    await router.replace(body.returnTo || '/')
    return
  }

  loading.value = false
  returnTo.value = body.returnTo || ''
  if (body.error === 'account_disabled') {
    message.value = 'This account can no longer post on the marketplace.'
  } else if (body.error === 'state_mismatch') {
    message.value = 'The marketplace sign-in request is no longer valid. Start again from the plugin page.'
  } else {
    showRetry.value = true
    message.value = 'Sign-in did not complete. Try again, or go back to the marketplace.'
  }
})
</script>

<style lang="scss" scoped>
.auth-callback {
  min-height: 60vh;
  display: grid;
  place-items: center;
}

.auth-card {
  width: min(480px, 100%);
  padding: 2rem;
  border: 1px solid var(--nb-c-component-plain-border);
  border-radius: 16px;
  background: var(--nb-c-surface, #fff);
  box-shadow: 0 20px 50px rgba(15, 23, 42, 0.08);
}

.auth-title {
  margin: 0 0 0.75rem;
  font-size: 1.5rem;
}

.auth-copy {
  margin: 0;
  color: var(--nb-c-text-subtle);
  line-height: 1.6;
}

.auth-actions {
  display: flex;
  gap: 0.75rem;
  margin-top: 1.25rem;
}
</style>
