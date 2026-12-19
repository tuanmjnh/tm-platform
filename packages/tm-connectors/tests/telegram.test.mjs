import assert from 'node:assert/strict'
import { createHash, createHmac } from 'node:crypto'
import { ConnectorError, getConnectorCapabilities } from '../dist/index.js'
import { createTelegramDriver, verifyTelegramLoginWidget } from '../dist/telegram.js'
import { connection, createFetchMock, jsonBody, jsonResponse } from './helpers.mjs'

const NOW = 1_700_000_000_000
const BOT_TOKEN = '123456:ABC-DEF_ghi'
const SECRET_TOKEN = 'webhook-secret-token'

function createDriver(fetch) {
  return createTelegramDriver({ fetch })
}

// 1. Metadata and capabilities
const metadataDriver = createDriver(createFetchMock(() => jsonResponse({})).fetch)
assert.equal(metadataDriver.id, 'telegram')
assert.deepEqual(metadataDriver.authKinds, ['static_token'])
assert.deepEqual(metadataDriver.allowedHosts, ['api.telegram.org'])
assert.deepEqual(metadataDriver.getCapabilities(), getConnectorCapabilities('telegram'))
const metadataCaps = metadataDriver.getCapabilities()
metadataCaps.sendMessage = false
assert.equal(metadataDriver.getCapabilities().sendMessage, true)

// 2. Profile via Bot API getMe
const profileMock = createFetchMock(() =>
  jsonResponse({
    ok: true,
    result: { id: 42, first_name: 'Ada', last_name: 'Lovelace', username: 'ada' }
  })
)
const profileDriver = createDriver(profileMock.fetch)
const profile = await profileDriver.getProfile(BOT_TOKEN)
assert.equal(profileMock.calls.length, 1)
const profileCall = profileMock.calls[0]
assert.equal(profileCall.url, `https://api.telegram.org/bot${BOT_TOKEN}/getMe`)
assert.equal(profileCall.parsedUrl.hostname, 'api.telegram.org')
assert.equal(profileCall.parsedUrl.pathname, `/bot${BOT_TOKEN}/getMe`)
assert.equal(profileCall.method, 'POST')
assert.equal(profileCall.headers.accept, 'application/json')
assert.equal(profileCall.headers['content-type'], 'application/json')
assert.equal(profileCall.redirect, 'manual')
assert.equal(profileCall.credentials, 'omit')
assert.deepEqual(jsonBody(profileCall), {})
assert.deepEqual(profile, { id: '42', name: 'Ada Lovelace', username: 'ada' })

const minimalProfileDriver = createDriver(
  createFetchMock(() => jsonResponse({ ok: true, result: { id: 'user-7', first_name: 'Only' } })).fetch
)
assert.deepEqual(await minimalProfileDriver.getProfile(BOT_TOKEN), { id: 'user-7', name: 'Only' })
const bareProfileDriver = createDriver(
  createFetchMock(() => jsonResponse({ ok: true, result: { id: 7 } })).fetch
)
assert.deepEqual(await bareProfileDriver.getProfile(BOT_TOKEN), { id: '7' })

// 3. Token and method validation before any fetch
const guardMock = createFetchMock(() => jsonResponse({ ok: true, result: { id: 1 } }))
const guardDriver = createDriver(guardMock.fetch)
for (const badToken of ['', 'bad token', '123/abc', '123:abc/../x', '123:abc?x=1', '123:abc#x', '123:abc\\x']) {
  await assert.rejects(
    () => guardDriver.getProfile(badToken),
    err => err instanceof ConnectorError && err.code === 'connector.token_missing' && err.providerId === 'telegram',
    `token ${JSON.stringify(badToken)} should be rejected`
  )
}
for (const badMethod of ['', 'get me', 'get-me', 'get.me', 'get/me', '../getMe', '/', '/get Me', '1getMe', '//getMe']) {
  await assert.rejects(
    () =>
      guardDriver.request({
        connection: connection('telegram', BOT_TOKEN),
        path: badMethod
      }),
    err => err instanceof ConnectorError && err.code === 'connector.invalid_request' && err.providerId === 'telegram',
    `method ${JSON.stringify(badMethod)} should be rejected`
  )
}
assert.equal(guardMock.calls.length, 0)

// 4. Bot API envelope failures
const envelopeErrorDriver = createDriver(
  createFetchMock(() => jsonResponse({ ok: false, description: 'Unauthorized' })).fetch
)
await assert.rejects(
  () => envelopeErrorDriver.getProfile(BOT_TOKEN),
  err =>
    err instanceof ConnectorError &&
    err.code === 'connector.provider_error' &&
    err.providerId === 'telegram' &&
    err.status === 200 &&
    err.message === 'Unauthorized'
)
const envelopeDefaultErrorDriver = createDriver(
  createFetchMock(() => jsonResponse({ ok: false })).fetch
)
await assert.rejects(
  () => envelopeDefaultErrorDriver.getProfile(BOT_TOKEN),
  err =>
    err instanceof ConnectorError &&
    err.code === 'connector.provider_error' &&
    err.message === 'Telegram Bot API request failed'
)
const longDescription = 'x'.repeat(300)
const truncatedErrorDriver = createDriver(
  createFetchMock(() => jsonResponse({ ok: false, description: longDescription })).fetch
)
await assert.rejects(
  () => truncatedErrorDriver.getProfile(BOT_TOKEN),
  err => err instanceof ConnectorError && err.code === 'connector.provider_error' && err.message.length === 200
)
const invalidEnvelopeMock = createFetchMock(() => jsonResponse([]))
const invalidEnvelopeDriver = createDriver(invalidEnvelopeMock.fetch)
await assert.rejects(
  () => invalidEnvelopeDriver.getProfile(BOT_TOKEN),
  err => err instanceof ConnectorError && err.code === 'connector.invalid_response' && err.providerId === 'telegram'
)
assert.equal(invalidEnvelopeMock.calls.length, 1)
const missingIdDriver = createDriver(createFetchMock(() => jsonResponse({ ok: true })).fetch)
await assert.rejects(
  () => missingIdDriver.getProfile(BOT_TOKEN),
  err => err instanceof ConnectorError && err.code === 'connector.invalid_response' && err.providerId === 'telegram'
)

// 5. Generic bot API request and HTTP error mapping
const sendMock = createFetchMock(() => jsonResponse({ ok: true, result: { message_id: 7 } }))
const sendDriver = createDriver(sendMock.fetch)
const sendResult = await sendDriver.request({
  connection: connection('telegram', BOT_TOKEN),
  path: '/sendMessage',
  method: 'GET',
  query: { chat_id: '42' },
  body: { text: 'hi' }
})
assert.deepEqual(sendResult, { message_id: 7 })
assert.equal(sendMock.calls.length, 1)
assert.equal(sendMock.calls[0].method, 'POST')
assert.equal(sendMock.calls[0].parsedUrl.pathname, `/bot${BOT_TOKEN}/sendMessage`)
assert.equal(sendMock.calls[0].parsedUrl.searchParams.get('chat_id'), '42')
assert.equal(sendMock.calls[0].headers['content-type'], 'application/json')
assert.deepEqual(jsonBody(sendMock.calls[0]), { text: 'hi' })

const noSlashMock = createFetchMock(() => jsonResponse({ ok: true, result: { id: 1 } }))
const noSlashDriver = createDriver(noSlashMock.fetch)
await noSlashDriver.request({ connection: connection('telegram', BOT_TOKEN), path: 'getMe' })
assert.equal(noSlashMock.calls[0].parsedUrl.pathname, `/bot${BOT_TOKEN}/getMe`)
assert.deepEqual(jsonBody(noSlashMock.calls[0]), {})

const rateLimitedMock = createFetchMock(() =>
  jsonResponse({ ok: false, description: 'Too Many Requests' }, 429, { 'Retry-After': '3' })
)
const rateLimitedDriver = createDriver(rateLimitedMock.fetch)
await assert.rejects(
  () => rateLimitedDriver.getProfile(BOT_TOKEN),
  err =>
    err instanceof ConnectorError &&
    err.code === 'connector.rate_limited' &&
    err.retryable === true &&
    err.retryAfterMs === 3000 &&
    err.providerId === 'telegram'
)
assert.equal(rateLimitedMock.calls.length, 1)
const unauthorizedMock = createFetchMock(() => jsonResponse({ ok: false, description: 'Unauthorized' }, 401))
const unauthorizedDriver = createDriver(unauthorizedMock.fetch)
await assert.rejects(
  () => unauthorizedDriver.getProfile(BOT_TOKEN),
  err => err instanceof ConnectorError && err.code === 'connector.auth_failed' && err.providerId === 'telegram'
)

// 6. Webhook secret-token verification
assert.equal(
  await metadataDriver.verifyWebhook({
    headers: { 'X-Telegram-Bot-Api-Secret-Token': SECRET_TOKEN },
    rawBody: '{}',
    secret: SECRET_TOKEN
  }),
  true
)
assert.equal(
  await metadataDriver.verifyWebhook({
    headers: { 'x-telegram-bot-api-secret-token': SECRET_TOKEN },
    rawBody: new TextEncoder().encode('{}'),
    secret: SECRET_TOKEN
  }),
  true
)
assert.equal(
  await metadataDriver.verifyWebhook({
    headers: { 'X-Telegram-Bot-Api-Secret-Token': 'other-token' },
    rawBody: '{}',
    secret: SECRET_TOKEN
  }),
  false
)
assert.equal(
  await metadataDriver.verifyWebhook({ headers: {}, rawBody: '{}', secret: SECRET_TOKEN }),
  false
)
assert.equal(
  await metadataDriver.verifyWebhook({
    headers: { 'X-Telegram-Bot-Api-Secret-Token': SECRET_TOKEN },
    rawBody: '{}',
    secret: ''
  }),
  false
)
assert.equal(
  await metadataDriver.verifyWebhook({
    headers: { 'X-Telegram-Bot-Api-Secret-Token': '' },
    rawBody: '{}',
    secret: SECRET_TOKEN
  }),
  false
)

// 7. Telegram Login Widget verification
const authDate = 1_700_000_000
const baseWidgetData = {
  auth_date: authDate,
  first_name: 'Ada',
  id: 42,
  last_name: 'Lovelace',
  username: 'ada'
}
function widgetHash(data, botToken) {
  const dataCheckString = Object.keys(data)
    .filter(key => key !== 'hash' && data[key] !== undefined)
    .sort()
    .map(key => `${key}=${data[key]}`)
    .join('\n')
  const secretKey = createHash('sha256').update(botToken).digest()
  return createHmac('sha256', secretKey).update(dataCheckString).digest('hex')
}
const authDateMs = authDate * 1000
const widgetData = { ...baseWidgetData, hash: widgetHash(baseWidgetData, BOT_TOKEN) }
assert.equal(
  await verifyTelegramLoginWidget({
    data: widgetData,
    botToken: BOT_TOKEN,
    nowMs: authDateMs + 10_000
  }),
  true
)
assert.equal(
  await verifyTelegramLoginWidget({
    data: { ...widgetData, hash: widgetData.hash.toUpperCase() },
    botToken: BOT_TOKEN,
    nowMs: authDateMs + 10_000
  }),
  true
)
assert.equal(
  await verifyTelegramLoginWidget({
    data: { ...widgetData, last_name: undefined, hash: widgetHash({ ...baseWidgetData, last_name: undefined }, BOT_TOKEN) },
    botToken: BOT_TOKEN,
    nowMs: authDateMs + 10_000
  }),
  true
)
assert.equal(
  await verifyTelegramLoginWidget({
    data: { ...widgetData, first_name: 'Mallory' },
    botToken: BOT_TOKEN,
    nowMs: authDateMs + 10_000
  }),
  false
)
assert.equal(
  await verifyTelegramLoginWidget({
    data: widgetData,
    botToken: '999:WRONG-BOT-TOKEN',
    nowMs: authDateMs + 10_000
  }),
  false
)
assert.equal(
  await verifyTelegramLoginWidget({
    data: { ...baseWidgetData, hash: 'not-a-hash' },
    botToken: BOT_TOKEN,
    nowMs: authDateMs + 10_000
  }),
  false
)
assert.equal(
  await verifyTelegramLoginWidget({
    data: { ...baseWidgetData },
    botToken: BOT_TOKEN,
    nowMs: authDateMs + 10_000
  }),
  false
)
assert.equal(
  await verifyTelegramLoginWidget({
    data: widgetData,
    botToken: BOT_TOKEN,
    nowMs: authDateMs + 24 * 60 * 60 * 1000
  }),
  true
)
assert.equal(
  await verifyTelegramLoginWidget({
    data: widgetData,
    botToken: BOT_TOKEN,
    nowMs: authDateMs + 24 * 60 * 60 * 1000 + 1
  }),
  false
)
assert.equal(
  await verifyTelegramLoginWidget({
    data: widgetData,
    botToken: BOT_TOKEN,
    nowMs: authDateMs - 5 * 60 * 1000
  }),
  true
)
assert.equal(
  await verifyTelegramLoginWidget({
    data: widgetData,
    botToken: BOT_TOKEN,
    nowMs: authDateMs - 5 * 60 * 1000 - 1
  }),
  false
)
assert.equal(
  await verifyTelegramLoginWidget({
    data: widgetData,
    botToken: BOT_TOKEN,
    nowMs: authDateMs + 60_000,
    maxAgeSeconds: 60
  }),
  true
)
assert.equal(
  await verifyTelegramLoginWidget({
    data: widgetData,
    botToken: BOT_TOKEN,
    nowMs: authDateMs + 60_001,
    maxAgeSeconds: 60
  }),
  false
)
assert.equal(
  await verifyTelegramLoginWidget({
    data: { ...widgetData, auth_date: String(authDate) },
    botToken: BOT_TOKEN,
    nowMs: authDateMs + 1000
  }),
  true
)
assert.equal(
  await verifyTelegramLoginWidget({
    data: { ...widgetData, auth_date: 0 },
    botToken: BOT_TOKEN,
    nowMs: authDateMs + 1000
  }),
  false
)
assert.equal(
  await verifyTelegramLoginWidget({
    data: { ...widgetData, auth_date: undefined },
    botToken: BOT_TOKEN,
    nowMs: authDateMs + 1000
  }),
  false
)
assert.equal(
  await verifyTelegramLoginWidget({ data: widgetData, botToken: '', nowMs: authDateMs + 1000 }),
  false
)
assert.equal(await verifyTelegramLoginWidget(null), false)
assert.equal(await verifyTelegramLoginWidget({ botToken: BOT_TOKEN }), false)

console.log('connectors telegram: all assertions passed')
