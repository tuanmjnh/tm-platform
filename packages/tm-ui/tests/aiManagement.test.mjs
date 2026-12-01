import assert from 'node:assert/strict'
import {
  AIConnectionActionsMenu,
  AIConnectionCard,
  AIConnectionModelsModal,
  AIProviderConnectionsPage,
  AIProviderPicker,
  AIUsageQuotaModal,
  useCursorModelList
} from '../dist/index.js'

assert.ok(AIProviderPicker)
assert.ok(AIConnectionActionsMenu)
assert.ok(AIConnectionCard)
assert.ok(AIConnectionModelsModal)
assert.ok(AIUsageQuotaModal)
assert.ok(AIProviderConnectionsPage)

// Test useCursorModelList pagination, deduplication, and append error preservation
let failNext = false
const controller = useCursorModelList(async (query) => {
  if (failNext) throw new Error('network glitch')
  if (!query.cursor) {
    return {
      items: [
        { id: 'm-1', providerId: 'openai', name: 'm-1', provenance: 'provider-reported', enabled: true },
        { id: 'm-2', providerId: 'openai', name: 'm-2', provenance: 'provider-reported', enabled: true }
      ],
      nextCursor: 'm-2',
      hasMore: true,
      total: 3
    }
  }
  return {
    items: [
      { id: 'm-2', providerId: 'openai', name: 'm-2', provenance: 'provider-reported', enabled: true },
      { id: 'm-3', providerId: 'openai', name: 'm-3', provenance: 'provider-reported', enabled: true }
    ],
    hasMore: false,
    total: 3
  }
}, { limit: 2 })

await controller.loadFirstPage({ connectionId: 'c-1' })
assert.equal(controller.items.value.length, 2)
assert.equal(controller.hasMore.value, true)

failNext = true
await controller.loadNextPage()
assert.equal(controller.appendError.value, 'network glitch')
assert.equal(controller.items.value.length, 2, 'append failure must preserve existing rows')

failNext = false
await controller.loadNextPage()
assert.equal(controller.appendError.value, null)
assert.equal(controller.items.value.length, 3, 'deduplicates overlapping cursor rows')
assert.equal(controller.hasMore.value, false)

console.log('tm-ui aiManagement tests passed')
