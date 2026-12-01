import type { DefineComponent } from 'vue'
import type { AIProviderPickerItem } from '@nuxt/ui'

export interface AIProviderPickerProps {
  open: boolean
  providers: AIProviderPickerItem[]
  loading?: boolean
  title?: string
  searchPlaceholder?: string
  emptyText?: string
  connectLabel?: string
}

declare const AIProviderPicker: DefineComponent<AIProviderPickerProps, {}, {}, {}, {}, {}, {}, Record<string, unknown[]>>
export default AIProviderPicker
