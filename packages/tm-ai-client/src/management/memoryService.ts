import { anthropicAdapter } from '../adapters/anthropic'
import { openAICompatibleAdapter } from '../adapters/openai'
import { AI_PROVIDERS, providerInfo } from '../config/providers'
import { AIClientError, isLocalEndpoint } from '../errors'
import { assertSafeRemoteAiEndpoint, buildRemoteEndpointHeaders } from '../remote'
import { discoverAllModels } from './discovery'
import { createUnsupportedUsageProvider, type AIUsageProvider } from './usage'
import type {
  AIConnectionTestResult,
  AIConnectionView,
  AIDiscoverySummary,
  AIModelCapabilities,
  AIModelDescriptor,
  AIModelListQuery,
  AIModelPage,
  AIProviderDefinitionView,
  AIProviderManagementService,
  AIScope,
  AIUsagePeriod,
  AIUsageSnapshot,
  ConnectedProviderView,
  CreateAIConnectionInput,
  UpdateAIConnectionInput
} from './types'

interface InternalConnection extends AIConnectionView {
  apiKey?: string
  secretRef?: string
  customHeaders?: Record<string, string>
}

export interface InMemoryAIManagementOptions {
  fetchImpl?: typeof fetch
  usageProviders?: Record<string, AIUsageProvider>
  customDefinitions?: AIProviderDefinitionView[]
  allowPrivateEndpoints?: boolean
}

function toDefinitionView(info: (typeof AI_PROVIDERS)[number], supportsUsage: boolean): AIProviderDefinitionView {
  return {
    id: info.key,
    name: info.name,
    family: info.family,
    icon: info.icon,
    defaultBaseUrl: info.defaultBaseUrl,
    keyless: info.keyless,
    docsUrl: info.docsUrl,
    supportsUsage,
    supportsDiscovery: true,
    isCustom: info.key === 'custom' || info.key === 'custom_openai',
    category: info.category,
    vendor: info.vendor,
    aliases: info.aliases,
    envHint: info.envHint,
    capabilities: info.capabilities,
    description: info.description,
    maturity: info.maturity,
    featured: info.featured,
    isLocal: info.isLocal
  }
}

function toPublicConnection(conn: InternalConnection): AIConnectionView {
  const { apiKey: _k, secretRef: _r, customHeaders: _h, ...view } = conn
  return view
}

/**
 * Standalone in-memory `AIProviderManagementService` for local apps, tests,
 * and reference implementations of §26 behavior.
 */
export function createInMemoryAIManagementService(
  options: InMemoryAIManagementOptions = {}
): AIProviderManagementService {
  const fetchImpl = options.fetchImpl ?? globalThis.fetch
  const usageProviders = options.usageProviders ?? {}
  const unsupportedUsage = createUnsupportedUsageProvider()

  const definitions = new Map<string, AIProviderDefinitionView>()
  for (const p of AI_PROVIDERS) {
    definitions.set(p.key, toDefinitionView(p, Boolean(usageProviders[p.key])))
  }
  for (const custom of options.customDefinitions ?? []) {
    definitions.set(custom.id, custom)
  }

  const connections = new Map<string, InternalConnection>()
  const modelsByConnection = new Map<string, AIModelDescriptor[]>()
  let seq = 0

  function getConnOrThrow(id: string): InternalConnection {
    const conn = connections.get(id)
    if (!conn) throw new AIClientError('ai.bad-shape', `Connection "${id}" not found`, { status: 404 })
    return conn
  }

  return {
    async listConnectedProviders(_scope?: AIScope): Promise<ConnectedProviderView[]> {
      const grouped = new Map<string, AIConnectionView[]>()
      for (const conn of connections.values()) {
        const list = grouped.get(conn.providerId) ?? []
        list.push(toPublicConnection(conn))
        grouped.set(conn.providerId, list)
      }
      const out: ConnectedProviderView[] = []
      for (const [providerId, conns] of grouped.entries()) {
        const def = definitions.get(providerId)
        if (!def || conns.length === 0) continue
        out.push({ provider: def, connections: conns })
      }
      return out
    },

    async listConnectableProviders(_scope?: AIScope, query?: string): Promise<AIProviderDefinitionView[]> {
      const q = String(query || '').trim().toLowerCase()
      return Array.from(definitions.values()).filter(def => {
        if (!q) return true
        return (
          def.name.toLowerCase().includes(q) ||
          def.id.toLowerCase().includes(q) ||
          (def.vendor ?? '').toLowerCase().includes(q) ||
          (def.category ?? '').toLowerCase().includes(q) ||
          (def.description ?? '').toLowerCase().includes(q) ||
          (def.aliases ?? []).some(a => a.toLowerCase().includes(q)) ||
          (def.capabilities ?? []).some(c => c.toLowerCase().includes(q))
        )
      })
    },

    async createConnection(input: CreateAIConnectionInput): Promise<AIConnectionView> {
      const def = definitions.get(input.providerId) ?? (providerInfo(input.providerId) ? toDefinitionView(providerInfo(input.providerId)!, false) : undefined)
      if (!def) {
        throw new AIClientError('ai.bad-shape', `Unknown provider "${input.providerId}"`)
      }
      const isChromeLocal = def.family === 'chrome-local'
      const baseUrl = isChromeLocal
        ? 'chrome://ai'
        : (input.baseUrl ?? def.defaultBaseUrl ?? '').trim().replace(/\/+$/, '')
      if (!baseUrl) {
        throw new AIClientError('ai.no-base-url', `Base URL is required for provider "${input.providerId}"`)
      }
      const trustClass = isChromeLocal
        ? 'local'
        : (input.trustClass ?? (isLocalEndpoint(baseUrl) ? 'local' : 'public'))
      if (!isChromeLocal) {
        assertSafeRemoteAiEndpoint(baseUrl, { trustClass, allowPrivate: options.allowPrivateEndpoints })
      }

      const now = new Date().toISOString()
      const id = `conn-${++seq}`
      const conn: InternalConnection = {
        id,
        providerId: def.id,
        name: input.name.trim() || def.name,
        mode: input.mode ?? (trustClass === 'local' ? 'local' : 'app'),
        trustClass,
        baseUrl,
        enabled: input.enabled ?? true,
        hasSecret: Boolean(input.apiKey || input.secretRef),
        defaultModelId: input.defaultModelId ?? null,
        healthStatus: 'untested',
        createdAt: now,
        updatedAt: now,
        apiKey: input.apiKey,
        secretRef: input.secretRef,
        customHeaders: input.customHeaders
      }
      connections.set(id, conn)
      modelsByConnection.set(id, [])
      return toPublicConnection(conn)
    },

    async updateConnection(id: string, patch: UpdateAIConnectionInput): Promise<AIConnectionView> {
      const conn = getConnOrThrow(id)
      const nextUrl = patch.baseUrl ? patch.baseUrl.trim().replace(/\/+$/, '') : conn.baseUrl
      const nextTrust = patch.trustClass ?? conn.trustClass
      if (patch.baseUrl) {
        assertSafeRemoteAiEndpoint(nextUrl, { trustClass: nextTrust, allowPrivate: options.allowPrivateEndpoints })
      }
      conn.name = patch.name !== undefined ? patch.name.trim() : conn.name
      conn.baseUrl = nextUrl
      conn.trustClass = nextTrust
      if (patch.enabled !== undefined) conn.enabled = patch.enabled
      if (patch.apiKey !== undefined) {
        conn.apiKey = patch.apiKey || undefined
        conn.hasSecret = Boolean(conn.apiKey || conn.secretRef)
      }
      if (patch.secretRef !== undefined) {
        conn.secretRef = patch.secretRef || undefined
        conn.hasSecret = Boolean(conn.apiKey || conn.secretRef)
      }
      if (patch.customHeaders !== undefined) conn.customHeaders = patch.customHeaders
      conn.updatedAt = new Date().toISOString()
      return toPublicConnection(conn)
    },

    async testConnection(id: string, opts?: { signal?: AbortSignal }): Promise<AIConnectionTestResult> {
      const conn = getConnOrThrow(id)
      const started = Date.now()
      const testedAt = new Date().toISOString()
      const def = definitions.get(conn.providerId)
      if (def?.family === 'chrome-local') {
        const lm = (globalThis as { LanguageModel?: { availability?: () => Promise<string> } }).LanguageModel
        if (!lm || typeof lm.availability !== 'function') {
          const latencyMs = Date.now() - started
          conn.healthStatus = 'offline'
          conn.lastTestedAt = testedAt
          conn.latencyMs = latencyMs
          conn.lastError = 'LanguageModel API unavailable in current runtime'
          return { connectionId: id, status: 'offline', ok: false, testedAt, latencyMs, message: conn.lastError }
        }
        const avail = await lm.availability().catch(() => 'unavailable')
        const latencyMs = Date.now() - started
        const ok = avail === 'available'
        conn.healthStatus = ok ? 'connected' : avail === 'unavailable' ? 'offline' : 'degraded'
        conn.lastTestedAt = testedAt
        conn.latencyMs = latencyMs
        conn.lastError = ok ? undefined : `Gemini Nano status: ${avail}`
        return {
          connectionId: id,
          status: conn.healthStatus,
          ok,
          testedAt,
          latencyMs,
          ...(conn.lastError ? { message: conn.lastError } : {})
        }
      }
      const adapter = def?.family === 'anthropic' ? anthropicAdapter : openAICompatibleAdapter
      const built = adapter.buildModelsRequest({
        provider: conn.providerId,
        baseUrl: conn.baseUrl,
        apiKey: conn.apiKey,
        mode: conn.mode
      })
      const headers = {
        ...built.headers,
        ...buildRemoteEndpointHeaders({ extraHeaders: conn.customHeaders })
      }
      try {
        const res = await fetchImpl(built.url, { method: 'GET', headers, signal: opts?.signal })
        const latencyMs = Date.now() - started
        if (res.status === 401 || res.status === 403) {
          conn.healthStatus = 'auth_failed'
          conn.lastTestedAt = testedAt
          conn.latencyMs = latencyMs
          conn.lastError = `Authentication failed (${res.status})`
          return { connectionId: id, status: 'auth_failed', ok: false, testedAt, latencyMs, message: conn.lastError }
        }
        if (res.status === 429) {
          conn.healthStatus = 'rate_limited'
          conn.lastTestedAt = testedAt
          conn.latencyMs = latencyMs
          conn.lastError = 'Rate limited (429)'
          return { connectionId: id, status: 'rate_limited', ok: false, testedAt, latencyMs, message: conn.lastError }
        }
        if (!res.ok) {
          conn.healthStatus = 'degraded'
          conn.lastTestedAt = testedAt
          conn.latencyMs = latencyMs
          conn.lastError = `HTTP ${res.status}`
          return { connectionId: id, status: 'degraded', ok: false, testedAt, latencyMs, message: conn.lastError }
        }
        conn.healthStatus = 'connected'
        conn.lastTestedAt = testedAt
        conn.latencyMs = latencyMs
        conn.lastError = undefined
        return { connectionId: id, status: 'connected', ok: true, testedAt, latencyMs }
      } catch (err) {
        const latencyMs = Date.now() - started
        conn.healthStatus = 'offline'
        conn.lastTestedAt = testedAt
        conn.latencyMs = latencyMs
        conn.lastError = String((err as Error)?.message || 'Connection failed')
        return { connectionId: id, status: 'offline', ok: false, testedAt, latencyMs, message: conn.lastError }
      }
    },

    async discoverModels(id: string, opts?: { signal?: AbortSignal }): Promise<AIDiscoverySummary> {
      const conn = getConnOrThrow(id)
      const def = definitions.get(conn.providerId)
      if (def?.family === 'chrome-local') {
        const now = new Date().toISOString()
        const existing = modelsByConnection.get(id) ?? []
        const already = existing.find(m => m.id === 'gemini-nano')
        const model: AIModelDescriptor = already ?? {
          id: 'gemini-nano',
          providerId: conn.providerId,
          connectionId: id,
          name: 'gemini-nano',
          displayName: 'Gemini Nano (Chrome Built-in Local)',
          capabilities: { chat: true, streaming: true },
          provenance: 'provider-reported',
          enabled: true,
          isDefault: conn.defaultModelId === 'gemini-nano',
          lastVerifiedAt: now
        }
        if (!already) {
          modelsByConnection.set(id, [...existing, model])
        }
        return {
          connectionId: id,
          providerId: conn.providerId,
          discovered: 1,
          inserted: already ? 0 : 1,
          updated: 0,
          unchanged: already ? 1 : 0,
          skipped: 0,
          failed: 0,
          truncated: false,
          syncedAt: now
        }
      }
      const adapter = def?.family === 'anthropic' ? anthropicAdapter : openAICompatibleAdapter
      const existing = modelsByConnection.get(id) ?? []

      const outcome = await discoverAllModels({
        connectionId: id,
        providerId: conn.providerId,
        existingModels: existing,
        signal: opts?.signal,
        fetchPage: async (cursor, signal) => {
          const built = adapter.buildModelsRequest({
            provider: conn.providerId,
            baseUrl: conn.baseUrl,
            apiKey: conn.apiKey,
            mode: conn.mode
          })
          const url = new URL(built.url)
          if (cursor) url.searchParams.set('after_id', cursor)
          const res = await fetchImpl(url.toString(), {
            method: 'GET',
            headers: { ...built.headers, ...(conn.customHeaders ?? {}) },
            signal
          })
          if (!res.ok) {
            throw new AIClientError('ai.http-error', `Discovery failed with HTTP ${res.status}`, { status: res.status })
          }
          const json = await res.json() as Record<string, unknown>
          const parsed = adapter.parseModelsResponse(json)
          const nextCursor = typeof json.last_id === 'string' && json.has_more === true
            ? json.last_id
            : typeof json.next_cursor === 'string'
              ? json.next_cursor
              : undefined
          return {
            models: parsed.map(m => ({ id: m.id, name: m.label, displayName: m.label })),
            nextCursor
          }
        }
      })

      modelsByConnection.set(id, outcome.mergedModels.map(m => ({
        ...m,
        isDefault: conn.defaultModelId === m.id
      })))
      return outcome.summary
    },

    async listModels(query: AIModelListQuery): Promise<AIModelPage> {
      const conn = query.connectionId ? getConnOrThrow(query.connectionId) : null
      const sourceList = conn
        ? (modelsByConnection.get(conn.id) ?? [])
        : Array.from(modelsByConnection.values()).flat()

      const q = String(query.q || '').trim().toLowerCase()
      const filtered = sourceList
        .filter(m => {
          if (query.providerId && m.providerId !== query.providerId) return false
          if (query.enabled !== undefined && m.enabled !== query.enabled) return false
          if (query.source && m.provenance !== query.source) return false
          if (query.capability && !m.capabilities[query.capability]) return false
          if (q && !m.id.toLowerCase().includes(q) && !(m.displayName || '').toLowerCase().includes(q)) {
            return false
          }
          return true
        })
        .sort((a, b) => a.id.localeCompare(b.id))

      const limit = Math.max(1, Math.min(query.limit ?? 50, 200))
      const startIndex = query.cursor
        ? filtered.findIndex(m => m.id > query.cursor!)
        : 0
      const effectiveStart = startIndex === -1 ? filtered.length : startIndex
      const items = filtered.slice(effectiveStart, effectiveStart + limit).map(m => ({
        ...m,
        isDefault: conn ? conn.defaultModelId === m.id : m.isDefault
      }))
      const hasMore = effectiveStart + limit < filtered.length
      const nextCursor = hasMore && items.length > 0 ? items[items.length - 1]!.id : undefined

      return { items, nextCursor, hasMore, total: filtered.length }
    },

    async addManualModel(connectionId: string, model: { id: string; displayName?: string; capabilities?: AIModelCapabilities }): Promise<AIModelDescriptor> {
      const conn = getConnOrThrow(connectionId)
      const list = modelsByConnection.get(connectionId) ?? []
      const cleanId = model.id.trim()
      if (!cleanId) throw new AIClientError('ai.bad-shape', 'Model ID is required')
      const entry: AIModelDescriptor = {
        id: cleanId,
        providerId: conn.providerId,
        connectionId,
        name: cleanId,
        displayName: model.displayName?.trim() || cleanId,
        capabilities: model.capabilities ?? {},
        provenance: 'manual',
        enabled: true,
        isDefault: conn.defaultModelId === cleanId
      }
      const idx = list.findIndex(m => m.id === cleanId)
      if (idx >= 0) list[idx] = entry
      else list.push(entry)
      modelsByConnection.set(connectionId, list)
      return entry
    },

    async setDefaultModel(connectionId: string, modelId: string): Promise<void> {
      const conn = getConnOrThrow(connectionId)
      const list = modelsByConnection.get(connectionId) ?? []
      const target = list.find(m => m.id === modelId)
      if (!target) {
        throw new AIClientError('ai.bad-shape', `Model "${modelId}" does not exist in connection "${connectionId}"`, { status: 404 })
      }
      if (!target.enabled) {
        throw new AIClientError('ai.bad-shape', `Cannot set disabled model "${modelId}" as default`, { status: 400 })
      }
      conn.defaultModelId = modelId
      conn.updatedAt = new Date().toISOString()
    },

    async clearDefaultModel(connectionId: string): Promise<void> {
      const conn = getConnOrThrow(connectionId)
      conn.defaultModelId = null
      conn.updatedAt = new Date().toISOString()
    },

    async setModelEnabled(modelId: string, enabled: boolean): Promise<void> {
      for (const [connId, list] of modelsByConnection.entries()) {
        const found = list.find(m => m.id === modelId)
        if (found) {
          found.enabled = enabled
          const conn = connections.get(connId)
          if (!enabled && conn?.defaultModelId === modelId) {
            conn.defaultModelId = null
          }
          return
        }
      }
      throw new AIClientError('ai.bad-shape', `Model "${modelId}" not found`, { status: 404 })
    },

    async deleteModel(modelId: string): Promise<void> {
      for (const [connId, list] of modelsByConnection.entries()) {
        const next = list.filter(m => m.id !== modelId)
        if (next.length !== list.length) {
          modelsByConnection.set(connId, next)
          const conn = connections.get(connId)
          if (conn?.defaultModelId === modelId) conn.defaultModelId = null
          return
        }
      }
    },

    async getUsage(connectionId: string, period?: AIUsagePeriod): Promise<AIUsageSnapshot> {
      const conn = getConnOrThrow(connectionId)
      const provider = usageProviders[conn.providerId] ?? unsupportedUsage
      return provider.getUsage({ connectionId: conn.id, providerId: conn.providerId, period })
    },

    async deleteConnection(id: string): Promise<void> {
      connections.delete(id)
      modelsByConnection.delete(id)
    }
  }
}
