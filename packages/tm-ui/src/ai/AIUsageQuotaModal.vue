<script setup lang="ts">
import StatusBadge from './StatusBadge.vue'

export interface AIUsageModalMetric {
  key: string
  label: string
  kind: string
  used?: number
  limit?: number
  remaining?: number
  unit?: string
  currency?: string
  resetAt?: string
  source: string
}

export interface AIUsageModalSnapshot {
  providerId: string
  connectionId: string
  fetchedAt: string
  status: 'available' | 'partial' | 'unsupported' | 'not_authorized' | 'not_configured' | 'temporarily_unavailable'
  metrics: AIUsageModalMetric[]
  message?: string
  docsUrl?: string
}

withDefaults(defineProps<{
  open: boolean
  connectionName: string
  snapshot: AIUsageModalSnapshot | null
  loading?: boolean
  title?: string
  unsupportedText?: string
  refreshLabel?: string
}>(), {
  loading: false,
  title: 'Quota & Usage',
  unsupportedText: 'Not supported by this provider/API',
  refreshLabel: 'Refresh'
})

const emit = defineEmits<{
  'update:open': [value: boolean]
  'refresh': []
}>()

function percentage(m: AIUsageModalMetric): number | null {
  if (typeof m.used !== 'number' || typeof m.limit !== 'number' || m.limit <= 0) return null
  return Math.min(100, Math.round((m.used / m.limit) * 100))
}
</script>

<template>
  <UModal :open="open" :title="`${title} — ${connectionName}`" @update:open="emit('update:open', $event)">
    <template #body>
      <div class="space-y-4">
        <div class="flex items-center justify-between">
          <StatusBadge
            v-if="snapshot"
            :label="snapshot.status"
            :color="snapshot.status === 'available' ? 'success' : snapshot.status === 'unsupported' ? 'neutral' : 'warning'"
          />
          <UButton
            color="neutral"
            variant="ghost"
            size="xs"
            icon="i-lucide-refresh-cw"
            :loading="loading"
            :label="refreshLabel"
            @click="emit('refresh')"
          />
        </div>

        <div v-if="loading" class="py-6 text-center text-sm text-muted">Loading...</div>
        <div v-else-if="!snapshot || snapshot.status === 'unsupported'" class="py-6 text-center space-y-1">
          <div class="text-sm font-medium">{{ unsupportedText }}</div>
          <div v-if="snapshot?.message" class="text-xs text-muted">{{ snapshot.message }}</div>
        </div>
        <div v-else-if="snapshot.metrics.length === 0" class="py-6 text-center text-sm text-muted">
          {{ snapshot.message || snapshot.status }}
        </div>
        <div v-else class="space-y-3">
          <div
            v-for="m in snapshot.metrics"
            :key="m.key"
            class="p-3 rounded-lg border border-default space-y-1.5"
          >
            <div class="flex items-center justify-between text-sm">
              <span class="font-medium">{{ m.label }}</span>
              <span class="text-xs text-muted">{{ m.source }}</span>
            </div>
            <div class="text-xs text-muted">
              <span v-if="m.used !== undefined">{{ m.used }}</span>
              <span v-if="m.limit !== undefined"> / {{ m.limit }}</span>
              <span v-if="m.unit"> {{ m.unit }}</span>
              <span v-if="m.currency"> {{ m.currency }}</span>
            </div>
            <div v-if="percentage(m) !== null" class="h-1.5 rounded bg-muted overflow-hidden">
              <div class="h-full bg-primary" :style="{ width: `${percentage(m)}%` }" />
            </div>
          </div>
          <div class="text-xs text-muted">Fetched at: {{ snapshot.fetchedAt }}</div>
        </div>
      </div>
    </template>
  </UModal>
</template>
