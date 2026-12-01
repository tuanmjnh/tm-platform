<script setup lang="ts">
import { computed } from 'vue'

export interface AIConnectionActionPermissions {
  test?: boolean
  viewModels?: boolean
  discoverModels?: boolean
  viewUsage?: boolean
  edit?: boolean
  toggleEnabled?: boolean
  share?: boolean
  delete?: boolean
}

const props = withDefaults(defineProps<{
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
}>(), {
  supportsUsage: false,
  busyAction: null,
  permissions: () => ({
    test: true,
    viewModels: true,
    discoverModels: true,
    viewUsage: true,
    edit: true,
    toggleEnabled: true,
    share: false,
    delete: true
  }),
  labels: () => ({})
})

const emit = defineEmits<{
  'test': []
  'view-models': []
  'discover-models': []
  'view-usage': []
  'edit': []
  'toggle-enabled': []
  'share': []
  'delete': []
}>()

const menuItems = computed(() => {
  const primary = []
  if (props.permissions.test !== false) {
    primary.push({
      label: props.labels.test || 'Test connection',
      icon: 'i-lucide-plug-zap',
      disabled: Boolean(props.busyAction),
      onSelect: () => emit('test')
    })
  }
  if (props.permissions.viewModels !== false) {
    primary.push({
      label: props.labels.viewModels || 'View / manage models',
      icon: 'i-lucide-cpu',
      onSelect: () => emit('view-models')
    })
  }
  if (props.permissions.discoverModels !== false) {
    primary.push({
      label: props.labels.discoverModels || 'Fetch / refresh all models',
      icon: 'i-lucide-refresh-cw',
      disabled: Boolean(props.busyAction),
      onSelect: () => emit('discover-models')
    })
  }
  if (props.permissions.viewUsage !== false) {
    primary.push({
      label: props.labels.viewUsage || 'Check quota / usage',
      icon: 'i-lucide-gauge',
      disabled: !props.supportsUsage,
      onSelect: () => emit('view-usage')
    })
  }

  const secondary = []
  if (props.permissions.edit !== false) {
    secondary.push({
      label: props.labels.edit || 'Edit connection',
      icon: 'i-lucide-pencil',
      onSelect: () => emit('edit')
    })
  }
  if (props.permissions.toggleEnabled !== false) {
    secondary.push({
      label: props.enabled ? (props.labels.disable || 'Disable') : (props.labels.enable || 'Enable'),
      icon: props.enabled ? 'i-lucide-pause-circle' : 'i-lucide-play-circle',
      onSelect: () => emit('toggle-enabled')
    })
  }
  if (props.permissions.share) {
    secondary.push({
      label: props.labels.share || 'Share / manage grants',
      icon: 'i-lucide-share-2',
      onSelect: () => emit('share')
    })
  }
  if (props.permissions.delete !== false) {
    secondary.push({
      label: props.labels.delete || 'Delete',
      icon: 'i-lucide-trash-2',
      color: 'error' as const,
      onSelect: () => emit('delete')
    })
  }

  return [primary, secondary].filter(group => group.length > 0)
})
</script>

<template>
  <UDropdownMenu :items="menuItems">
    <UButton
      color="neutral"
      variant="ghost"
      size="xs"
      icon="i-lucide-ellipsis-vertical"
      :loading="Boolean(busyAction)"
      aria-label="Connection actions"
    />
  </UDropdownMenu>
</template>
