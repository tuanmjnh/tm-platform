import type { DefineComponent } from 'vue'
import type { AbortSignal, CursorModelPage, CursorModelQuery } from '@nuxt/ui'

export interface AIConnectionModelsModalProps {
  open: boolean
  connectionId: string
  connectionName: string
  providerId: string
  fetcher: (query: CursorModelQuery, signal: AbortSignal) => Promise<CursorModelPage>
  title?: string
  searchPlaceholder?: string
  loadMoreLabel?: string
  emptyText?: string
  refreshing?: boolean
}

declare const AIConnectionModelsModal: DefineComponent<AIConnectionModelsModalProps, {}, {}, {}, {}, {}, {}, Record<string, unknown[]>>
export default AIConnectionModelsModal
