<script setup lang="ts">
import { onUnmounted, ref, watch } from 'vue'
import StatusBadge from './StatusBadge.vue'
import { useCursorModelList, type CursorModelPage, type CursorModelQuery } from './useCursorModelList.js'

const props = withDefaults(defineProps<{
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
}>(), {
  title: 'Connection Models',
  searchPlaceholder: 'Search model ID or name...',
  loadMoreLabel: 'Load more',
  emptyText: 'No models found',
  refreshing: false
})

const emit = defineEmits<{
  'update:open': [value: boolean]
  'discover': []
  'set-default': [modelId: string]
  'clear-default': []
  'toggle-enabled': [payload: { modelId: string; enabled: boolean }]
  'delete-model': [modelId: string]
  'add-manual': [payload: { id: string; displayName?: string }]
}>()

const search = ref('')
const manualOpen = ref(false)
const manualId = ref('')
const manualName = ref('')
const sentinelEl = ref<HTMLElement | null>(null)

const {
  items,
  total,
  hasMore,
  initialLoading,
  loadingMore,
  error,
  appendError,
  loadFirstPage,
  loadNextPage,
  abortActive
} = useCursorModelList(props.fetcher, { limit: 50 })

let searchTimer: ReturnType<typeof setTimeout> | null = null
let observer: IntersectionObserver | null = null

function reload(): void {
  if (!props.connectionId) return
  void loadFirstPage({ connectionId: props.connectionId, q: search.value.trim() || undefined })
}

watch(
  () => [props.open, props.connectionId] as const,
  ([isOpen]) => {
    if (isOpen) {
      search.value = ''
      reload()
    } else {
      abortActive()
    }
  },
  { immediate: true }
)

watch(search, () => {
  if (!props.open) return
  if (searchTimer) clearTimeout(searchTimer)
  searchTimer = setTimeout(() => reload(), 250)
})

watch(sentinelEl, (el) => {
  observer?.disconnect()
  observer = null
  if (!el || typeof IntersectionObserver === 'undefined') return
  observer = new IntersectionObserver((entries) => {
    if (entries.some(e => e.isIntersecting) && hasMore.value && !loadingMore.value) {
      void loadNextPage()
    }
  })
  observer.observe(el)
})

onUnmounted(() => {
  if (searchTimer) clearTimeout(searchTimer)
  observer?.disconnect()
  abortActive()
})

function submitManual(): void {
  const id = manualId.value.trim()
  if (!id) return
  emit('add-manual', { id, displayName: manualName.value.trim() || undefined })
  manualId.value = ''
  manualName.value = ''
  manualOpen.value = false
}

defineExpose({ reload })
</script>

<template>
  <UModal :open="open" :title="`${title} — ${connectionName}`" @update:open="emit('update:open', $event)">
    <template #body>
      <div class="space-y-3">
        <div class="flex items-center gap-2">
          <UInput
            v-model="search"
            class="w-full"
            icon="i-lucide-search"
            :placeholder="searchPlaceholder"
          />
          <UButton
            color="neutral"
            variant="ghost"
            size="sm"
            icon="i-lucide-refresh-cw"
            :loading="refreshing"
            @click="emit('discover')"
          />
          <UButton
            color="primary"
            variant="soft"
            size="sm"
            icon="i-lucide-plus"
            @click="manualOpen = !manualOpen"
          />
        </div>

        <div v-if="manualOpen" class="p-3 rounded-lg border border-default space-y-2">
          <UInput v-model="manualId" class="w-full" placeholder="Model ID (e.g. gpt-4o)" />
          <UInput v-model="manualName" class="w-full" placeholder="Display name (optional)" />
          <div class="flex justify-end gap-2">
            <UButton color="neutral" variant="ghost" size="xs" label="Cancel" @click="manualOpen = false" />
            <UButton color="primary" variant="soft" size="xs" label="Add" @click="submitManual" />
          </div>
        </div>

        <div class="text-xs text-muted flex items-center justify-between">
          <span>{{ providerId }} · {{ total ?? items.length }} models</span>
        </div>

        <div v-if="initialLoading" class="py-8 text-center text-sm text-muted">
          Loading...
        </div>
        <div v-else-if="error" class="py-6 text-center space-y-2">
          <div class="text-sm text-error">{{ error }}</div>
          <UButton color="neutral" variant="ghost" size="xs" label="Retry" @click="reload" />
        </div>
        <div v-else-if="items.length === 0" class="py-8 text-center text-sm text-muted">
          {{ emptyText }}
        </div>
        <div v-else class="max-h-[380px] overflow-y-auto divide-y divide-default">
          <div
            v-for="m in items"
            :key="m.id"
            class="flex items-center justify-between gap-2 py-2 px-1"
          >
            <div class="min-w-0">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="font-mono text-xs font-medium truncate">{{ m.id }}</span>
                <StatusBadge v-if="m.isDefault" label="default" color="primary" />
                <StatusBadge :label="m.provenance" color="neutral" />
              </div>
              <div v-if="m.displayName && m.displayName !== m.id" class="text-xs text-muted truncate">
                {{ m.displayName }}
              </div>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <UButton
                v-if="m.isDefault"
                color="neutral"
                variant="ghost"
                size="xs"
                label="Unset"
                @click="emit('clear-default')"
              />
              <UButton
                v-else-if="m.enabled"
                color="primary"
                variant="soft"
                size="xs"
                label="Default"
                @click="emit('set-default', m.id)"
              />
              <USwitch
                :model-value="m.enabled"
                size="xs"
                @update:model-value="emit('toggle-enabled', { modelId: m.id, enabled: Boolean($event) })"
              />
              <UButton
                color="error"
                variant="ghost"
                size="xs"
                icon="i-lucide-trash-2"
                @click="emit('delete-model', m.id)"
              />
            </div>
          </div>

          <div ref="sentinelEl" class="py-2 text-center">
            <div v-if="appendError" class="space-y-1">
              <div class="text-xs text-error">{{ appendError }}</div>
              <UButton color="neutral" variant="ghost" size="xs" label="Retry" @click="loadNextPage" />
            </div>
            <UButton
              v-else-if="hasMore"
              color="neutral"
              variant="ghost"
              size="xs"
              :loading="loadingMore"
              :label="loadMoreLabel"
              @click="loadNextPage"
            />
          </div>
        </div>
      </div>
    </template>
  </UModal>
</template>
