import {
  downloadChromeLocalModels,
  type DownloadChromeLocalModelsOptions
} from './downloader'
import { ChromeAIError } from './errors'
import { ChromeAISessionPool, defaultChromeAISessionPool } from './sessionPool'
import type { ChromeExtensionSurface, ChromeLocalAIStatus } from './types'

export interface ChromeStorageAreaLike {
  get(keys: string | string[] | null): Promise<Record<string, unknown>>
  set(items: Record<string, unknown>): Promise<void>
  remove?(keys: string | string[]): Promise<void>
}

export interface ExtensionSurfaceDetectionInput {
  href?: string
  hasWindow?: boolean
  isServiceWorker?: boolean
  popupViewMatch?: boolean
  sidePanelHint?: boolean
  offscreenHint?: boolean
  optionsHint?: boolean
}

/**
 * Detects which Chrome Extension (MV3) or browser surface the code is running in
 * so callers can block 4GB downloads / long generations inside ephemeral Popups
 * and guide users to Side Panel, Options, or Offscreen Document.
 */
export function detectExtensionSurface(
  input: ExtensionSurfaceDetectionInput = {}
): ChromeExtensionSurface {
  const scope = globalThis as unknown as {
    window?: unknown
    document?: unknown
    location?: { href?: string; pathname?: string }
    ServiceWorkerGlobalScope?: unknown
    chrome?: {
      extension?: {
        getViews?: (filter?: { type?: string }) => unknown[]
      }
    }
  }

  const isServiceWorker = input.isServiceWorker ?? (
    typeof scope.ServiceWorkerGlobalScope !== 'undefined'
    && typeof scope.window === 'undefined'
  )
  if (isServiceWorker) return 'service-worker'

  const href = (input.href ?? scope.location?.href ?? '').toLowerCase()
  const hasWindow = input.hasWindow ?? typeof scope.window !== 'undefined'
  if (!hasWindow && !href) return 'unknown'

  if (input.offscreenHint || /offscreen(\.html)?(\?|#|$)/i.test(href)) {
    return 'offscreen'
  }
  if (input.sidePanelHint || /side[-_]?panel(\.html)?(\?|#|$)/i.test(href)) {
    return 'side-panel'
  }
  if (input.optionsHint || /options(\.html)?(\?|#|$)/i.test(href)) {
    return 'options'
  }

  if (input.popupViewMatch || /popup(\.html)?(\?|#|$)/i.test(href)) {
    return 'popup'
  }

  try {
    const getViews = scope.chrome?.extension?.getViews
    if (typeof getViews === 'function' && typeof scope.window !== 'undefined') {
      const popups = getViews({ type: 'popup' })
      if (Array.isArray(popups) && popups.includes(scope.window)) {
        return 'popup'
      }
    }
  } catch {
    // Ignore when not in an extension context
  }

  if (href.startsWith('http://') || href.startsWith('https://')) {
    return 'web-tab'
  }
  if (href.startsWith('chrome-extension://')) {
    return 'side-panel'
  }
  return 'unknown'
}

export interface AssertSafeSurfaceOptions {
  surface?: ChromeExtensionSurface
  allowPopup?: boolean
  allowServiceWorker?: boolean
  detectionInput?: ExtensionSurfaceDetectionInput
}

/**
 * Guards against running ~4GB model downloads or long-running AI generation
 * inside a Chrome Extension Popup (which auto-closes on blur and cancels the
 * session/monitor) or an ephemeral MV3 Service Worker.
 */
export function assertSafeLongRunningSurface(
  action: 'download' | 'generate',
  options: AssertSafeSurfaceOptions = {}
): ChromeExtensionSurface {
  const surface = options.surface ?? detectExtensionSurface(options.detectionInput)

  if (surface === 'popup' && !options.allowPopup) {
    const label = action === 'download'
      ? 'Do not download the ~4GB AI model inside an Extension Popup because clicking outside closes the Popup and disconnects progress monitoring.'
      : 'Do not run long AI generation inside an Extension Popup because clicking outside closes the Popup and destroys the active session.'
    throw new ChromeAIError(
      'chrome-ai.extension-popup-blocked',
      `${label} Open the Side Panel, Options page, or an Offscreen Document instead.`,
      { fallbackSuggested: false, surface }
    )
  }

  if (surface === 'service-worker' && !options.allowServiceWorker) {
    throw new ChromeAIError(
      'chrome-ai.extension-popup-blocked',
      'Do not hold Gemini Nano sessions or run long downloads inside an MV3 Service Worker (it may suspend after 30s idle). Use an Offscreen Document or Side Panel instead.',
      { fallbackSuggested: false, surface }
    )
  }

  return surface
}

/**
 * Extension-safe wrapper for `downloadChromeLocalModels` that blocks execution
 * inside ephemeral Popups / Service Workers before starting the ~4GB download.
 */
export async function downloadChromeLocalModelsFromExtension(
  options: DownloadChromeLocalModelsOptions & AssertSafeSurfaceOptions = {}
): Promise<ChromeLocalAIStatus> {
  assertSafeLongRunningSurface('download', options)
  return downloadChromeLocalModels(options)
}

/** Minimal stored connection record compatible with `@tuanmjnh/tm-ai-client`'s `AIConfigStore`. */
export interface ChromeStoredAIModel {
  modelId: string
  displayName?: string
  enabled: boolean
  isPrimary?: boolean
  discoveredAt?: string
}

export interface ChromeStoredAIConnection {
  ownerId: string
  connectionId: string
  providerKey: string
  baseUrl: string
  apiKeyCipher: string
  apiKeyEnv?: string
  enabled: boolean
  models: ChromeStoredAIModel[]
  createdAt?: string
  updatedAt?: string
}

export type ChromeStoredAIConnectionInput = Omit<
  ChromeStoredAIConnection,
  'ownerId' | 'models' | 'createdAt' | 'updatedAt'
> & {
  models?: Array<Partial<ChromeStoredAIModel> & { modelId: string }>
}

export interface ChromeAIConfigStore {
  listConnections(): Promise<ChromeStoredAIConnection[]>
  upsertConnection(record: ChromeStoredAIConnectionInput): Promise<ChromeStoredAIConnection>
  removeConnection(connectionId: string): Promise<void>
  replaceModels(connectionId: string, models: ChromeStoredAIModel[]): Promise<void>
}

const DEFAULT_STORAGE_PREFIX = 'tm.ai.config.v1'

/**
 * Async `AIConfigStore` backed by `chrome.storage.local` or `chrome.storage.sync`
 * so Chrome Extensions can persist both API-key providers and `chrome_local`
 * using the exact same store interface as TM Nuxt/Node apps.
 */
export function createChromeStorageAIConfigStore(
  storageArea: ChromeStorageAreaLike,
  ownerId: string,
  options: { keyPrefix?: string } = {}
): ChromeAIConfigStore {
  const key = `${options.keyPrefix || DEFAULT_STORAGE_PREFIX}.${ownerId}`

  async function read(): Promise<ChromeStoredAIConnection[]> {
    const bag = await storageArea.get(key)
    const raw = bag?.[key]
    if (Array.isArray(raw)) {
      return raw.filter(
        (entry): entry is ChromeStoredAIConnection =>
          Boolean(entry && typeof entry === 'object' && typeof (entry as { connectionId?: unknown }).connectionId === 'string')
      )
    }
    if (typeof raw === 'string' && raw.trim()) {
      try {
        const parsed = JSON.parse(raw)
        return Array.isArray(parsed)
          ? parsed.filter(
              (entry): entry is ChromeStoredAIConnection =>
                Boolean(entry && typeof entry === 'object' && typeof (entry as { connectionId?: unknown }).connectionId === 'string')
            )
          : []
      } catch {
        return []
      }
    }
    return []
  }

  async function write(records: ChromeStoredAIConnection[]): Promise<void> {
    await storageArea.set({ [key]: records })
  }

  function cleanModels(models: ChromeStoredAIConnectionInput['models']): ChromeStoredAIModel[] {
    const seen = new Set<string>()
    const out: ChromeStoredAIModel[] = []
    for (const m of models ?? []) {
      const modelId = String(m?.modelId ?? '').trim()
      if (!modelId || seen.has(modelId)) continue
      seen.add(modelId)
      out.push({
        modelId,
        ...(typeof m.displayName === 'string' && m.displayName.trim() ? { displayName: m.displayName.trim() } : {}),
        enabled: m.enabled !== false,
        ...(m.isPrimary ? { isPrimary: true } : {}),
        ...(typeof m.discoveredAt === 'string' && m.discoveredAt ? { discoveredAt: m.discoveredAt } : {})
      })
    }
    return out
  }

  return {
    async listConnections() {
      return read()
    },

    async upsertConnection(input) {
      const connectionId = String(input.connectionId ?? '').trim()
      if (!connectionId) {
        throw new ChromeAIError('chrome-ai.invalid-input', 'connectionId is required', {
          fallbackSuggested: false
        })
      }
      const records = await read()
      const idx = records.findIndex(r => r.connectionId === connectionId)
      const now = new Date().toISOString()
      const next: ChromeStoredAIConnection = {
        ownerId,
        connectionId,
        providerKey: String(input.providerKey ?? '').trim() || 'custom',
        baseUrl: String(input.baseUrl ?? '').trim().replace(/\/+$/, ''),
        apiKeyCipher: String(input.apiKeyCipher ?? '').trim(),
        ...(input.apiKeyEnv ? { apiKeyEnv: String(input.apiKeyEnv).trim() } : {}),
        enabled: input.enabled !== false,
        models: cleanModels(input.models),
        createdAt: idx >= 0 ? records[idx]!.createdAt || now : now,
        updatedAt: now
      }
      if (idx >= 0) records[idx] = next
      else records.push(next)
      await write(records)
      return next
    },

    async removeConnection(connectionId) {
      const records = await read()
      await write(records.filter(r => r.connectionId !== connectionId))
    },

    async replaceModels(connectionId, models) {
      const records = await read()
      const idx = records.findIndex(r => r.connectionId === connectionId)
      if (idx < 0) return
      records[idx] = {
        ...records[idx]!,
        models: cleanModels(models),
        updatedAt: new Date().toISOString()
      }
      await write(records)
    }
  }
}

export interface LifecycleCleanupOptions {
  pool?: ChromeAISessionPool
  target?: {
    addEventListener?: (event: string, listener: () => void) => void
    removeEventListener?: (event: string, listener: () => void) => void
  }
  onSuspendEvent?: {
    addListener?: (listener: () => void) => void
    removeListener?: (listener: () => void) => void
  }
}

/**
 * Registers automatic `pool.destroyAll()` cleanup when a Side Panel, Options tab,
 * or Offscreen Document unloads or suspends, preventing VRAM leaks.
 */
export function registerExtensionLifecycleCleanup(
  options: LifecycleCleanupOptions = {}
): () => void {
  const pool = options.pool ?? defaultChromeAISessionPool
  const scope = globalThis as unknown as {
    addEventListener?: (event: string, listener: () => void) => void
    removeEventListener?: (event: string, listener: () => void) => void
    chrome?: {
      runtime?: {
        onSuspend?: {
          addListener?: (listener: () => void) => void
          removeListener?: (listener: () => void) => void
        }
      }
    }
  }
  const target = options.target ?? scope
  const onSuspend = options.onSuspendEvent ?? scope.chrome?.runtime?.onSuspend

  const cleanup = () => {
    pool.destroyAll()
  }

  target?.addEventListener?.('pagehide', cleanup)
  target?.addEventListener?.('beforeunload', cleanup)
  onSuspend?.addListener?.(cleanup)

  return () => {
    target?.removeEventListener?.('pagehide', cleanup)
    target?.removeEventListener?.('beforeunload', cleanup)
    onSuspend?.removeListener?.(cleanup)
  }
}
