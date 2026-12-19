import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'

export function jsonResponse(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json', ...headers }
  })
}

export function emptyResponse(status = 204, headers = {}) {
  return new Response(null, { status, headers })
}

export function createFetchMock(handler) {
  const calls = []
  async function fetchMock(url, init = {}) {
    const headers = {}
    for (const [key, value] of Object.entries(init.headers ?? {})) headers[key.toLowerCase()] = value
    const call = {
      url: String(url),
      parsedUrl: new URL(String(url)),
      method: init.method ?? 'GET',
      headers,
      body: init.body,
      redirect: init.redirect,
      credentials: init.credentials
    }
    calls.push(call)
    return handler(call, calls.length - 1)
  }
  return { fetch: fetchMock, calls }
}

export function formParams(call) {
  assert.equal(typeof call.body, 'string')
  return new URLSearchParams(call.body)
}

export function jsonBody(call) {
  assert.equal(typeof call.body, 'string')
  return JSON.parse(call.body)
}

export function hmacHex(secret, body) {
  return createHmac('sha256', secret).update(body).digest('hex')
}

export function connection(provider, accessToken, extra = {}) {
  return {
    provider,
    externalAccountId: 'external-1',
    tokens: { accessToken },
    connectedAt: '2026-12-19T00:00:00.000Z',
    ...extra
  }
}
