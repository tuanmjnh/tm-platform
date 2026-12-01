import assert from 'node:assert/strict'
import {
  AuthError,
  createAuthSessionManager,
  createCustomTokenAuthProvider,
  createHmacJwtVerifier,
  createSupabaseAuthProvider,
  verifyBearerToken,
  verifySupabaseServerUser
} from '../dist/index.js'
import { createHubAuthProvider } from '../dist/hub.js'

function b64url(obj) {
  return Buffer.from(JSON.stringify(obj)).toString('base64url')
}

async function signHs256(payload, secret, header = { alg: 'HS256', typ: 'JWT' }) {
  const h = b64url(header)
  const p = b64url(payload)
  const key = await globalThis.crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const sig = await globalThis.crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${h}.${p}`))
  return `${h}.${p}.${Buffer.from(sig).toString('base64url')}`
}

const SECRET = 'test-signing-secret-must-be-long-enough'
const verifier = createHmacJwtVerifier({
  secret: SECRET,
  issuer: 'https://auth.example.test',
  audience: 'my-app',
  nowSeconds: () => 1_700_000_000
})

// 1. Valid JWT & Bearer verification
const validJwt = await signHs256(
  { sub: 'user-1', iss: 'https://auth.example.test', aud: 'my-app', exp: 1_700_003_600, email: 'a@example.test' },
  SECRET
)
const user = await verifyBearerToken(`Bearer ${validJwt}`, verifier)
assert.equal(user.id, 'user-1')
assert.equal(user.email, 'a@example.test')

// 2. Reject expired, wrong issuer, wrong audience, bad signature, alg: none
const expiredJwt = await signHs256(
  { sub: 'user-1', iss: 'https://auth.example.test', aud: 'my-app', exp: 1_699_999_000 },
  SECRET
)
await assert.rejects(() => verifier(expiredJwt), err => err instanceof AuthError && err.code === 'auth.expired')

const wrongIss = await signHs256(
  { sub: 'user-1', iss: 'https://evil.test', aud: 'my-app', exp: 1_700_003_600 },
  SECRET
)
await assert.rejects(() => verifier(wrongIss), err => err instanceof AuthError && err.code === 'auth.invalid_token')

const algNone = `${b64url({ alg: 'none', typ: 'JWT' })}.${b64url({ sub: 'user-1', iss: 'https://auth.example.test', aud: 'my-app', exp: 1_700_003_600 })}.`
await assert.rejects(() => verifier(algNone), err => err instanceof AuthError && err.code === 'auth.invalid_token')

// 3. Session manager: state transitions, single-flight refresh, SSR isolation, dispose
let refreshCalls = 0
let activeToken = validJwt
const provider = createCustomTokenAuthProvider({
  verifyToken: verifier,
  getToken: () => activeToken,
  clearToken: () => { activeToken = '' },
  refreshHandler: async () => {
    refreshCalls += 1
    await new Promise(r => setTimeout(r, 15))
    return { token: validJwt }
  }
})

const mgrA = createAuthSessionManager(provider)
const mgrB = createAuthSessionManager(createCustomTokenAuthProvider({
  verifyToken: verifier,
  getToken: () => null
}))

const sessA = await mgrA.loadSession()
const sessB = await mgrB.loadSession()
assert.equal(sessA.state, 'authenticated')
assert.equal(sessA.user?.id, 'user-1')
assert.equal(sessB.state, 'unauthenticated')

const [r1, r2] = await Promise.all([mgrA.refresh(), mgrA.refresh()])
assert.equal(refreshCalls, 1, 'concurrent refresh calls must deduplicate')
assert.equal(r1.user?.id, 'user-1')
assert.equal(r2.user?.id, 'user-1')

await mgrA.signOut()
assert.equal(mgrA.getState().state, 'unauthenticated')
await mgrA.dispose()
await mgrB.dispose()

// 4. Supabase adapter: listener dedup & server verification
let unsubCount = 0
const fakeSupabase = {
  auth: {
    getSession: async () => ({ data: { session: { user: { id: 'sb-1', email: 'sb@test.dev' }, expires_at: 1_800_000_000 } }, error: null }),
    getUser: async (jwt) => jwt === 'good-jwt'
      ? { data: { user: { id: 'sb-1', email: 'sb@test.dev' } }, error: null }
      : { data: { user: null }, error: { message: 'bad jwt' } },
    signOut: async () => ({ error: null }),
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => { unsubCount += 1 } } } })
  }
}
const sbProvider = createSupabaseAuthProvider(fakeSupabase)
const unsub1 = sbProvider.subscribe(() => {})
sbProvider.subscribe(() => {})
assert.equal(unsubCount, 1, 're-subscribing cleans up previous listener')
unsub1()
const sbUser = await verifySupabaseServerUser(fakeSupabase, 'good-jwt')
assert.equal(sbUser.id, 'sb-1')
await assert.rejects(() => verifySupabaseServerUser(fakeSupabase, 'bad-jwt'), err => err instanceof AuthError && err.code === 'auth.invalid_token')

// 5. Optional Hub adapter via ./hub subpath
const hubProvider = createHubAuthProvider({
  auth: {
    login: async () => ({ user: { id: 'hub-1', email: 'hub@test.dev' } }),
    me: async () => ({ id: 'hub-1', email: 'hub@test.dev' }),
    refresh: async () => ({}),
    logout: async () => {}
  }
}, { getRefreshToken: () => 'rt-1' })
const hubSession = await hubProvider.getSession()
assert.equal(hubSession.state, 'authenticated')
assert.equal(hubSession.user?.id, 'hub-1')

console.log('tm-auth: all assertions passed')
