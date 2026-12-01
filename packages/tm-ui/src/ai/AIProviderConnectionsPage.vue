<script setup lang="ts">
import { computed, ref } from 'vue'
import AIConnectionCard, { type AIConnectionCardItem } from './AIConnectionCard.vue'
import type { AIConnectionActionPermissions } from './AIConnectionActionsMenu.vue'

export interface ConnectedProviderGroup {
  provider: {
    id: string
    name: string
    family: string
    supportsUsage?: boolean
  }
  connections: AIConnectionCardItem[]
}

const props = withDefaults(defineProps<{
  groups: ConnectedProviderGroup[]
  busyByConnection?: Record<string, string | null>
  permissions?: AIConnectionActionPermissions
  connectLabel?: string
  searchPlaceholder?: string
  emptyTitle?: string
  emptyDescription?: string
}>(), {
  busyByConnection: () => ({}),
  connectLabel: 'Connect provider',
  searchPlaceholder: 'Search connected providers or connections...',
  emptyTitle: 'No AI providers connected',
  emptyDescription: 'Connect a provider to configure credentials and models.'
})

const emit = defineEmits<{
  'connect': []
  'test': [connectionId: string]
  'view-models': [connectionId: string]
  'discover-models': [connectionId: string]
  'view-usage': [connectionId: string]
  'edit': [connectionId: string]
  'toggle-enabled': [connectionId: string]
  'share': [connectionId: string]
  'delete': [connectionId: string]
}>()

const search = ref('')
const statusFilter = ref<'all' | 'enabled' | 'disabled'>('all')

const connectedGroups = computed(() => props.groups.filter(g => g.connections.length > 0))

const filteredGroups = computed(() => {
  const q = search.value.trim().toLowerCase()
  return connectedGroups.value
    .map(group => {
      const connections = group.connections.filter(c => {
        if (statusFilter.value === 'enabled' && !c.enabled) return false
        if (statusFilter.value === 'disabled' && c.enabled) return false
        if (!q) return true
        return (
          group.provider.name.toLowerCase().includes(q)
          || group.provider.id.toLowerCase().includes(q)
          || c.name.toLowerCase().includes(q)
          || c.baseUrl.toLowerCase().includes(q)
        )
      })
      return { ...group, connections }
    })
    .filter(group => group.connections.length > 0)
})

const totalProviders = computed(() => connectedGroups.value.length)
const totalConnections = computed(() =>
  connectedGroups.value.reduce((acc, g) => acc + g.connections.length, 0)
)
</script>

<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex items-center gap-2 flex-1 min-w-[220px]">
        <UInput
          v-model="search"
          class="w-full"
          icon="i-lucide-search"
          :placeholder="searchPlaceholder"
        />
      </div>
      <div class="flex items-center gap-2">
        <UButton
          v-for="tab in (['all', 'enabled', 'disabled'] as const)"
          :key="tab"
          :color="statusFilter === tab ? 'primary' : 'neutral'"
          :variant="statusFilter === tab ? 'soft' : 'ghost'"
          size="xs"
          :label="tab"
          @click="statusFilter = tab"
        />
        <UButton
          color="primary"
          variant="soft"
          size="sm"
          icon="i-lucide-plus"
          :label="connectLabel"
          @click="emit('connect')"
        />
      </div>
    </div>

    <div class="text-xs text-muted">
      {{ totalProviders }} providers · {{ totalConnections }} connections
    </div>

    <div v-if="filteredGroups.length === 0" class="py-10 text-center border border-dashed border-default rounded-lg space-y-2">
      <div class="text-sm font-medium">{{ emptyTitle }}</div>
      <div class="text-xs text-muted">{{ emptyDescription }}</div>
      <UButton color="primary" variant="soft" size="sm" :label="connectLabel" @click="emit('connect')" />
    </div>

    <div v-else class="space-y-4">
      <div v-for="group in filteredGroups" :key="group.provider.id" class="space-y-2">
        <div class="flex items-center justify-between text-xs font-medium text-muted">
          <span>{{ group.provider.name }} ({{ group.provider.family }})</span>
          <span>{{ group.connections.length }}</span>
        </div>
        <div class="space-y-2">
          <AIConnectionCard
            v-for="conn in group.connections"
            :key="conn.id"
            :connection="conn"
            :supports-usage="group.provider.supportsUsage"
            :busy-action="busyByConnection[conn.id] ?? null"
            :permissions="permissions"
            @test="emit('test', $event)"
            @view-models="emit('view-models', $event)"
            @discover-models="emit('discover-models', $event)"
            @view-usage="emit('view-usage', $event)"
            @edit="emit('edit', $event)"
            @toggle-enabled="emit('toggle-enabled', $event)"
            @share="emit('share', $event)"
            @delete="emit('delete', $event)"
          />
        </div>
      </div>
    </div>
  </div>
</template>
