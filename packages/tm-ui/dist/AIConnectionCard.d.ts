import type { DefineComponent } from 'vue'
import type { AIConnectionActionPermissions, AIConnectionCardItem } from '@nuxt/ui'

export interface AIConnectionCardProps {
  connection: AIConnectionCardItem
  supportsUsage?: boolean
  busyAction?: string | null
  permissions?: AIConnectionActionPermissions
}

declare const AIConnectionCard: DefineComponent<AIConnectionCardProps, {}, {}, {}, {}, {}, {}, Record<string, unknown[]>>
export default AIConnectionCard
