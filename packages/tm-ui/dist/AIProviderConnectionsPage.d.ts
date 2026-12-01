import type { DefineComponent } from 'vue'
import type { AIConnectionActionPermissions, ConnectedProviderGroup } from '@nuxt/ui'

export interface AIProviderConnectionsPageProps {
  groups: ConnectedProviderGroup[]
  busyByConnection?: Record<string, string | null>
  permissions?: AIConnectionActionPermissions
  connectLabel?: string
  searchPlaceholder?: string
  emptyTitle?: string
  emptyDescription?: string
}

declare const AIProviderConnectionsPage: DefineComponent<AIProviderConnectionsPageProps, {}, {}, {}, {}, {}, {}, Record<string, unknown[]>>
export default AIProviderConnectionsPage
