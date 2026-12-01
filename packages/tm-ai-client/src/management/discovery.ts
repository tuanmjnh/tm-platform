import { AIClientError } from '../errors'
import type { AIDiscoverySummary, AIModelDescriptor } from './types'

export interface DiscoveryPageResult {
  models: Array<{
    id: string
    name?: string
    displayName?: string
    family?: string
    capabilities?: AIModelDescriptor['capabilities']
    limits?: AIModelDescriptor['limits']
  }>
  nextCursor?: string
}

export interface DiscoverAllModelsOptions {
  connectionId: string
  providerId: string
  existingModels: readonly AIModelDescriptor[]
  fetchPage: (cursor?: string, signal?: AbortSignal) => Promise<DiscoveryPageResult>
  maxPages?: number
  maxModels?: number
  signal?: AbortSignal
}

export interface DiscoverAllModelsOutcome {
  summary: AIDiscoverySummary
  mergedModels: AIModelDescriptor[]
}

/**
 * Walks all provider model pages within safety limits and merges into the
 * existing catalog without overwriting `manual` entries or `enabled: false` states.
 */
export async function discoverAllModels(
  options: DiscoverAllModelsOptions
): Promise<DiscoverAllModelsOutcome> {
  const maxPages = options.maxPages ?? 20
  const maxModels = options.maxModels ?? 5_000
  const seenCursors = new Set<string>()
  const discoveredById = new Map<string, DiscoveryPageResult['models'][number]>()

  let cursor: string | undefined
  let pageCount = 0
  let truncated = false

  while (pageCount < maxPages) {
    if (options.signal?.aborted) {
      throw new AIClientError('ai.aborted', 'Model discovery was aborted')
    }
    pageCount += 1
    const page = await options.fetchPage(cursor, options.signal)
    for (const item of page.models) {
      const id = String(item.id || '').trim()
      if (!id) continue
      if (!discoveredById.has(id)) {
        discoveredById.set(id, item)
      }
      if (discoveredById.size >= maxModels) {
        truncated = true
        break
      }
    }
    if (truncated) break
    if (!page.nextCursor) break
    if (seenCursors.has(page.nextCursor)) {
      truncated = true
      break
    }
    seenCursors.add(page.nextCursor)
    cursor = page.nextCursor
  }

  if (pageCount >= maxPages && cursor) {
    truncated = true
  }

  const now = new Date().toISOString()
  const existingMap = new Map<string, AIModelDescriptor>()
  for (const m of options.existingModels) {
    existingMap.set(m.id, m)
  }

  let inserted = 0
  let updated = 0
  let unchanged = 0
  let skipped = 0

  for (const [id, item] of discoveredById.entries()) {
    const prev = existingMap.get(id)
    if (!prev) {
      inserted += 1
      existingMap.set(id, {
        id,
        providerId: options.providerId,
        connectionId: options.connectionId,
        name: item.name ?? id,
        displayName: item.displayName ?? item.name ?? id,
        family: item.family,
        capabilities: item.capabilities ?? {},
        limits: item.limits,
        provenance: 'provider-reported',
        enabled: true,
        lastVerifiedAt: now
      })
      continue
    }

    // Preserve manual entries and their operator-configured metadata.
    if (prev.provenance === 'manual') {
      skipped += 1
      continue
    }

    const nextDisplay = item.displayName ?? item.name ?? prev.displayName ?? prev.name
    const changed = prev.displayName !== nextDisplay || prev.family !== item.family
    if (changed) {
      updated += 1
      existingMap.set(id, {
        ...prev,
        displayName: nextDisplay,
        family: item.family ?? prev.family,
        limits: item.limits ?? prev.limits,
        lastVerifiedAt: now
      })
    } else {
      unchanged += 1
      existingMap.set(id, { ...prev, lastVerifiedAt: now })
    }
  }

  return {
    summary: {
      connectionId: options.connectionId,
      providerId: options.providerId,
      discovered: discoveredById.size,
      inserted,
      updated,
      unchanged,
      skipped,
      failed: 0,
      truncated,
      syncedAt: now
    },
    mergedModels: Array.from(existingMap.values())
  }
}
