import { ref } from 'vue'

export interface CursorModelItem {
  id: string
  providerId: string
  connectionId?: string | null
  name: string
  displayName?: string
  provenance: string
  enabled: boolean
  isDefault?: boolean
  capabilities?: Record<string, boolean | undefined>
}

export interface CursorModelPage {
  items: CursorModelItem[]
  nextCursor?: string
  hasMore: boolean
  total?: number
}

export interface CursorModelQuery {
  connectionId: string
  q?: string
  enabled?: boolean
  cursor?: string
  limit?: number
}

/**
 * Transport-agnostic controller for cursor-paginated model lists (§26.7).
 * Supports AbortSignal cancellation on query change, append loading without
 * discarding loaded rows, and retry on next-page failure.
 */
export function useCursorModelList(
  fetcher: (query: CursorModelQuery, signal: AbortSignal) => Promise<CursorModelPage>,
  options: { limit?: number } = {}
) {
  const items = ref<CursorModelItem[]>([])
  const total = ref<number | undefined>(undefined)
  const nextCursor = ref<string | undefined>(undefined)
  const hasMore = ref(false)
  const initialLoading = ref(false)
  const loadingMore = ref(false)
  const error = ref<string | null>(null)
  const appendError = ref<string | null>(null)

  let activeController: AbortController | null = null
  let lastQuery: Omit<CursorModelQuery, 'cursor'> | null = null

  function abortActive(): void {
    activeController?.abort()
    activeController = null
  }

  async function loadFirstPage(query: Omit<CursorModelQuery, 'cursor'>): Promise<void> {
    abortActive()
    const controller = new AbortController()
    activeController = controller
    lastQuery = { ...query }
    initialLoading.value = true
    error.value = null
    appendError.value = null

    try {
      const page = await fetcher({ ...query, limit: query.limit ?? options.limit ?? 50 }, controller.signal)
      if (controller.signal.aborted) return
      items.value = page.items
      nextCursor.value = page.nextCursor
      hasMore.value = page.hasMore
      total.value = page.total
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return
      error.value = String((err as Error)?.message || 'Failed to load models')
    } finally {
      if (activeController === controller) {
        initialLoading.value = false
      }
    }
  }

  async function loadNextPage(): Promise<void> {
    if (!lastQuery || !hasMore.value || !nextCursor.value) return
    if (initialLoading.value || loadingMore.value) return

    const controller = new AbortController()
    activeController = controller
    loadingMore.value = true
    appendError.value = null

    try {
      const page = await fetcher(
        { ...lastQuery, cursor: nextCursor.value, limit: lastQuery.limit ?? options.limit ?? 50 },
        controller.signal
      )
      if (controller.signal.aborted) return
      const seen = new Set(items.value.map(i => i.id))
      const fresh = page.items.filter(i => !seen.has(i.id))
      items.value = [...items.value, ...fresh]
      nextCursor.value = page.nextCursor
      hasMore.value = page.hasMore
      if (page.total !== undefined) total.value = page.total
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return
      appendError.value = String((err as Error)?.message || 'Failed to load more models')
    } finally {
      if (activeController === controller) {
        loadingMore.value = false
      }
    }
  }

  return {
    items,
    total,
    nextCursor,
    hasMore,
    initialLoading,
    loadingMore,
    error,
    appendError,
    loadFirstPage,
    loadNextPage,
    abortActive
  }
}
