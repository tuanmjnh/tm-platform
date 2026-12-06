import {
  findStoragePreset,
  resolveStoragePresetKey,
  storagePresetCapabilities,
  storageProviderDisplayName,
  storageProviderIconFor,
  type StorageProviderProtocol
} from './presets.js'
import type { StorageCapabilities } from './types.js'

export type StorageCatalogSource = 'hub' | 'app'

export const STORAGE_APP_ID_PREFIX = 'app:'

export function appStorageCatalogId(connectionId: string): string {
  return connectionId.startsWith(STORAGE_APP_ID_PREFIX)
    ? connectionId
    : `${STORAGE_APP_ID_PREFIX}${connectionId}`
}

export function stripAppStorageCatalogId(catalogId: string): string {
  return catalogId.startsWith(STORAGE_APP_ID_PREFIX)
    ? catalogId.slice(STORAGE_APP_ID_PREFIX.length)
    : catalogId
}

export function storageEndpointHost(endpoint?: string | null): string {
  const raw = String(endpoint || '').trim()
  if (!raw) return ''
  try {
    const withScheme = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`
    return new URL(withScheme).host.toLowerCase()
  } catch {
    return ''
  }
}

export interface StorageCatalogConnection {
  connectionId: string
  providerKey: string
  providerName: string
  providerIcon: string
  protocol: StorageProviderProtocol
  name: string
  label?: string | null
  source: StorageCatalogSource
  origin?: 'own' | 'granted' | 'app'
  environment?: string
  endpoint?: string | null
  bucket?: string | null
  region?: string | null
  prefix?: string | null
  isLocal: boolean
  hasSecret: boolean
  enabled: boolean
  capabilities: StorageCapabilities
  /** True when an app-configured connection targets the same provider+bucket+endpoint. */
  shadowed?: boolean
}

export interface HubStorageCatalogEntry {
  connectionId: string
  provider: string
  name: string
  label?: string | null
  environment?: string
  origin?: 'own' | 'granted'
  endpoint?: string | null
  bucket?: string | null
  region?: string | null
  prefix?: string | null
  enabled?: boolean
  capabilities?: Partial<StorageCapabilities>
}

export interface AppStorageConnectionInput {
  connectionId: string
  providerKey: string
  name?: string
  endpoint?: string
  bucket?: string
  region?: string
  prefix?: string
  enabled?: boolean
  hasSecret?: boolean
  isLocal?: boolean
  capabilities?: Partial<StorageCapabilities>
}

function normalizeCapabilities(
  presetIdOrAlias: string,
  override?: Partial<StorageCapabilities>
): StorageCapabilities {
  const base = storagePresetCapabilities(presetIdOrAlias)
  return {
    ...base,
    ...override,
    provenance: override?.provenance ?? base.provenance
  }
}

/**
 * Formats an app-managed storage connection for unified catalog rendering.
 * App connections use the `app:` prefix so they never collide with Hub ids.
 */
export function toAppStorageCatalogConnection(
  conn: AppStorageConnectionInput
): StorageCatalogConnection {
  const rawKey = String(conn.providerKey || '').trim()
  const providerKey = resolveStoragePresetKey(rawKey) ?? (rawKey || 's3-compatible')
  const preset = findStoragePreset(providerKey)
  const host = storageEndpointHost(conn.endpoint)

  return {
    connectionId: appStorageCatalogId(conn.connectionId),
    providerKey,
    providerName: storageProviderDisplayName(providerKey),
    providerIcon: storageProviderIconFor(providerKey, preset?.protocol),
    protocol: preset?.protocol ?? 'custom',
    name: conn.name?.trim() || host || storageProviderDisplayName(providerKey),
    source: 'app',
    origin: 'app',
    endpoint: conn.endpoint?.trim() || null,
    bucket: conn.bucket?.trim() || null,
    region: conn.region?.trim() || preset?.defaultRegion || null,
    prefix: conn.prefix?.trim() || preset?.defaultPrefix || null,
    isLocal: conn.isLocal ?? Boolean(preset?.isLocal),
    hasSecret: conn.hasSecret ?? Boolean(preset && !preset.requiresCredentials ? true : false),
    enabled: conn.enabled ?? true,
    capabilities: normalizeCapabilities(providerKey, conn.capabilities)
  }
}

function dedupeSignature(conn: {
  providerKey: string
  bucket?: string | null
  endpoint?: string | null
}): string | null {
  const bucket = (conn.bucket ?? '').trim().toLowerCase()
  const host = storageEndpointHost(conn.endpoint)
  if (!bucket && !host) return null
  return `${conn.providerKey}::${bucket}::${host}`
}

/**
 * Merges app-owned storage connections ahead of Hub-managed storage connections.
 * When both target the same provider + bucket + endpoint host, the Hub copy is
 * marked `shadowed: true` so pickers avoid duplicate destinations while preserving
 * the raw connection list for admin inspection.
 */
export function mergeStorageCatalog(
  hubConnections: readonly HubStorageCatalogEntry[],
  appConnections: readonly StorageCatalogConnection[]
): StorageCatalogConnection[] {
  const appSignatures = new Set<string>()
  for (const app of appConnections) {
    const sig = dedupeSignature(app)
    if (sig) appSignatures.add(sig)
  }

  const mappedHub: StorageCatalogConnection[] = hubConnections.map(hub => {
    const rawProvider = String(hub.provider || '').trim()
    const resolvedKey = resolveStoragePresetKey(rawProvider)
    const providerKey = resolvedKey ?? (rawProvider || 'tm-hub-gateway')
    const preset = resolvedKey ? findStoragePreset(resolvedKey) : undefined
    const sig = dedupeSignature({
      providerKey,
      bucket: hub.bucket,
      endpoint: hub.endpoint
    })

    return {
      connectionId: hub.connectionId,
      providerKey,
      providerName: resolvedKey ? storageProviderDisplayName(resolvedKey) : (rawProvider || 'Custom Storage'),
      providerIcon: storageProviderIconFor(providerKey, preset?.protocol ?? 'hub'),
      protocol: preset?.protocol ?? 'hub',
      name: hub.name || hub.label || storageProviderDisplayName(providerKey),
      label: hub.label ?? null,
      source: 'hub',
      origin: hub.origin ?? 'own',
      environment: hub.environment,
      endpoint: hub.endpoint ?? null,
      bucket: hub.bucket ?? null,
      region: hub.region ?? preset?.defaultRegion ?? null,
      prefix: hub.prefix ?? preset?.defaultPrefix ?? null,
      isLocal: Boolean(preset?.isLocal),
      hasSecret: true,
      enabled: hub.enabled ?? true,
      capabilities: normalizeCapabilities(providerKey, {
        ...hub.capabilities,
        provenance: 'provider-reported'
      }),
      shadowed: sig ? appSignatures.has(sig) : false
    }
  })

  return [...appConnections, ...mappedHub]
}

export function selectableStorageConnections(
  catalog: readonly StorageCatalogConnection[],
  options: {
    requireCapability?: keyof Omit<StorageCapabilities, 'provenance'>
    includeDisabled?: boolean
  } = {}
): StorageCatalogConnection[] {
  return catalog.filter(conn => {
    if (conn.shadowed) return false
    if (!options.includeDisabled && !conn.enabled) return false
    if (options.requireCapability && !conn.capabilities[options.requireCapability]) return false
    return true
  })
}
