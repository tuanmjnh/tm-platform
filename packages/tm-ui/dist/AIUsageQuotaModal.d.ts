import type { DefineComponent } from 'vue'
import type { AIUsageModalSnapshot } from '@nuxt/ui'

export interface AIUsageQuotaModalProps {
  open: boolean
  connectionName: string
  snapshot: AIUsageModalSnapshot | null
  loading?: boolean
  title?: string
  unsupportedText?: string
  refreshLabel?: string
}

declare const AIUsageQuotaModal: DefineComponent<AIUsageQuotaModalProps, {}, {}, {}, {}, {}, {}, Record<string, unknown[]>>
export default AIUsageQuotaModal
