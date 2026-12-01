import type { DefineComponent } from 'vue'
import type { AIConnectionActionPermissions } from '@nuxt/ui'

export interface AIConnectionActionsMenuProps {
  enabled: boolean
  supportsUsage?: boolean
  busyAction?: string | null
  permissions?: AIConnectionActionPermissions
  labels?: {
    test?: string
    viewModels?: string
    discoverModels?: string
    viewUsage?: string
    edit?: string
    enable?: string
    disable?: string
    share?: string
    delete?: string
  }
}

declare const AIConnectionActionsMenu: DefineComponent<AIConnectionActionsMenuProps, {}, {}, {}, {}, {}, {}, Record<string, unknown[]>>
export default AIConnectionActionsMenu
