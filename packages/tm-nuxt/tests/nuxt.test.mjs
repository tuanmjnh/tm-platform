import assert from 'node:assert/strict'
import { AuthError, createHmacJwtVerifier } from '@tuanmjnh/tm-auth'
import { AuthorizationError, ProviderError } from '@tuanmjnh/tm-core'
import { createTmRouteGuard, validateTmRuntimeConfig } from '../dist/index.js'
import { createServerAuthGuard } from '../dist/server.js'

function b64url(obj) {
  return Buffer.from(JSON.stringify(obj)).toString('base64url')
}

async function signHs256(payload, secret) {
  const h = b64url({ alg: 'HS256', typ: 'JWT' })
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

// 1. runtimeConfig.public secret leak guard
validateTmRuntimeConfig({ public: { appName: 'Demo', hubEnabled: false }, aiApiKey: 'server-only-ok' })
assert.throws(
  () => validateTmRuntimeConfig({ public: { nested: { cfAccessClientSecret: 'leak' } } }),
  err => err instanceof ProviderError && err.code === 'provider.policy_violation'
)

// 2. Hydration-safe route guard (no redirect loop during loading)
let mockSession = { user: null, state: 'loading', canRefresh: false }
const routeGuard = createTmRouteGuard({
  getSession: () => mockSession,
  hasPermission: p => (mockSession.user?.claims?.permissions ?? []).includes(p)
})
assert.deepEqual(routeGuard({ path: '/dashboard' }), { action: 'wait' })

mockSession = { user: null, state: 'unauthenticated', canRefresh: false }
assert.deepEqual(routeGuard({ path: '/dashboard' }), { action: 'redirect', to: '/login' })
assert.deepEqual(routeGuard({ path: '/login' }), { action: 'allow' })

mockSession = { user: { id: 'u1', provider: 'jwt', claims: { permissions: ['ai.use'] } }, state: 'authenticated', canRefresh: false }
assert.deepEqual(routeGuard({ path: '/ai', requiredPermission: 'ai.use' }), { action: 'allow' })
assert.deepEqual(routeGuard({ path: '/admin', requiredPermission: 'admin.read' }), { action: 'redirect', to: '/403' })

// 3. SSR request isolation & RBAC enforcement
const SECRET = 'ssr-test-secret-key-at-least-32-bytes'
const verifier = createHmacJwtVerifier({
  secret: SECRET,
  issuer: 'https://app.test',
  audience: 'web',
  nowSeconds: () => 1_700_000_000
})

const guard = createServerAuthGuard({
  verifyToken: verifier,
  appId: 'app-1',
  resolvePermissions: user => (user.id === 'u-admin' ? ['ai.use', 'ai.manage'] : ['ai.use'])
})

const tokenA = await signHs256({ sub: 'u-admin', iss: 'https://app.test', aud: 'web', exp: 1_700_003_600 }, SECRET)
const tokenB = await signHs256({ sub: 'u-viewer', iss: 'https://app.test', aud: 'web', exp: 1_700_003_600 }, SECRET)

const [resA, resB] = await Promise.all([
  guard.require({ headers: { authorization: `Bearer ${tokenA}` } }, 'ai.manage'),
  guard.require({ headers: { authorization: `Bearer ${tokenB}` } }, 'ai.use')
])
assert.equal(resA.user.id, 'u-admin')
assert.equal(resB.user.id, 'u-viewer')

await assert.rejects(
  () => guard.require({ headers: { authorization: `Bearer ${tokenB}` } }, 'ai.manage'),
  err => err instanceof AuthorizationError && err.status === 403
)
await assert.rejects(
  () => guard.require({ headers: {} }, 'ai.use'),
  err => err instanceof AuthError && err.code === 'auth.unauthenticated'
)

console.log('tm-nuxt: all assertions passed')
