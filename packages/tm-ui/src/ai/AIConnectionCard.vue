<script setup lang="ts">
import { computed } from 'vue'
import AIConnectionActionsMenu, { type AIConnectionActionPermissions } from './AIConnectionActionsMenu.vue'
import StatusBadge from './StatusBadge.vue'

export interface AIConnectionCardItem {
  id: string
  providerId: string
  name: string
  baseUrl: string
  enabled: boolean
  defaultModelId?: string | null
  healthStatus: 'connected' | 'degraded' | 'offline' | 'auth_failed' | 'rate_limited' | 'testing' | 'untested'
  lastTestedAt?: string
  latencyMs?: number
}

const props = withDefaults(defineProps<{
  connection: AIConnectionCardItem
  supportsUsage?: boolean
  busyAction?: string | null
  permissions?: AIConnectionActionPermissions
}>(), {
  supportsUsage: false,
  busyAction: null
})

const emit = defineEmits<{
  'test': [id: string]
  'view-models': [id: string]
  'discover-models': [id: string]
  'view-usage': [id: string]
  'edit': [id: string]
  'toggle-enabled': [id: string]
  'share': [id: string]
  'delete': [id: string]
}>()

const healthColor = computed(() => {
  switch (props.connection.healthStatus) {
    case 'connected': return 'success'
    case 'degraded':
    case 'rate_limited': return 'warning'
    case 'offline':
    case 'auth_failed': return 'error'
    case 'testing': return 'info'
    default: return 'neutral'
  }
})
</script>

<template>
  <div class="flex items-center justify-between gap-3 p-3 rounded-lg border border-default bg-default/50">
    <div class="min-w-0 space-y-1">
      <div class="flex items-center gap-2 flex-wrap">
        <span class="font-medium text-sm truncate">{{ connection.name }}</span>
        <StatusBadge
          :label="connection.healthStatus"
          :color="healthColor"
          :loading="busyAction === 'test' || connection.healthStatus === 'testing'"
        />
        <StatusBadge
          v-if="!connection.enabled"
          label="disabled"
          color="neutral"
        />
      </div>
      <div class="text-xs text-muted truncate">
        <span v-if="connection.defaultModelId" class="font-mono text-highlighted">{{ connection.defaultModelId }}</span>
        <span v-if="connection.defaultModelId"> · </span>
        <span>{{ connection.baseUrl }}</span>
        <span v-if="connection.latencyMs !== undefined"> · {{ connection.latencyMs }}ms</span>
      </div>
    </div>

    <div class="flex items-center gap-1 shrink-0">
      <AIConnectionActionsMenu
        :enabled="connection.enabled"
        :supports-usage="supportsUsage"
        :busy-action="busyAction"
        :permissions="permissions"
        @test="emit('test', connection.id)"
        @view-models="emit('view-models', connection.id)"
        @discover-models="emit('discover-models', connection.id)"
        @view-usage="emit('view-usage', connection.id)"
        @edit="emit('edit', connection.id)"
        @toggle-enabled="emit('toggle-enabled', connection.id)"
        @share="emit('share', connection.id)"
        @delete="emit('delete', connection.id)"
      />
    </div>
  </div>
</template>
