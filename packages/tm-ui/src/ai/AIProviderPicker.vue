<script setup lang="ts">
import { computed, ref } from 'vue'

export interface AIProviderPickerItem {
  id: string
  name: string
  family: string
  icon?: string
  defaultBaseUrl?: string | null
  isCustom?: boolean
}

const props = withDefaults(defineProps<{
  open: boolean
  providers: AIProviderPickerItem[]
  loading?: boolean
  title?: string
  searchPlaceholder?: string
  emptyText?: string
  connectLabel?: string
}>(), {
  loading: false,
  title: 'Connect AI Provider',
  searchPlaceholder: 'Search providers...',
  emptyText: 'No matching providers found',
  connectLabel: 'Connect'
})

const emit = defineEmits<{
  'update:open': [value: boolean]
  'select': [provider: AIProviderPickerItem]
}>()

const query = ref('')

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return props.providers
  return props.providers.filter(
    p => p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q) || p.family.toLowerCase().includes(q)
  )
})
</script>

<template>
  <UModal :open="open" :title="title" @update:open="emit('update:open', $event)">
    <template #body>
      <div class="space-y-3">
        <UInput
          v-model="query"
          class="w-full"
          icon="i-lucide-search"
          :placeholder="searchPlaceholder"
        />
        <div v-if="loading" class="py-6 text-center text-sm text-muted">
          ...
        </div>
        <div v-else-if="filtered.length === 0" class="py-6 text-center text-sm text-muted">
          {{ emptyText }}
        </div>
        <div v-else class="max-h-[340px] overflow-y-auto divide-y divide-default">
          <div
            v-for="p in filtered"
            :key="p.id"
            class="flex items-center justify-between gap-3 py-2.5 px-2 rounded hover:bg-elevated/60"
          >
            <div class="min-w-0">
              <div class="font-medium text-sm truncate">{{ p.name }}</div>
              <div class="text-xs text-muted truncate">{{ p.id }} · {{ p.family }}</div>
            </div>
            <UButton
              color="primary"
              variant="soft"
              size="xs"
              :label="connectLabel"
              @click="emit('select', p)"
            />
          </div>
        </div>
      </div>
    </template>
  </UModal>
</template>
