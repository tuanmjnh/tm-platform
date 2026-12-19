import type { ConnectorCapabilities, ConnectorProviderId } from './types.js'

export const CONNECTOR_PROVIDER_IDS: readonly ConnectorProviderId[] = [
  'facebook',
  'zalo',
  'tiktok',
  'telegram',
  'notion',
  'github',
  'google'
]

export const CONNECTOR_CAPABILITIES: Readonly<Record<ConnectorProviderId, ConnectorCapabilities>> = {
  facebook: {
    publishPost: true,
    publishMedia: true,
    sendMessage: false,
    readProfile: true,
    readContent: true,
    readWorkspace: false,
    webhooks: true,
    refreshable: true
  },
  zalo: {
    publishPost: false,
    publishMedia: false,
    sendMessage: true,
    readProfile: true,
    readContent: false,
    readWorkspace: false,
    webhooks: true,
    refreshable: true
  },
  tiktok: {
    publishPost: false,
    publishMedia: false,
    sendMessage: false,
    readProfile: true,
    readContent: true,
    readWorkspace: false,
    webhooks: false,
    refreshable: true
  },
  telegram: {
    publishPost: false,
    publishMedia: false,
    sendMessage: true,
    readProfile: true,
    readContent: false,
    readWorkspace: false,
    webhooks: true,
    refreshable: false
  },
  notion: {
    publishPost: false,
    publishMedia: false,
    sendMessage: false,
    readProfile: true,
    readContent: false,
    readWorkspace: true,
    webhooks: true,
    refreshable: false
  },
  github: {
    publishPost: false,
    publishMedia: false,
    sendMessage: false,
    readProfile: true,
    readContent: true,
    readWorkspace: false,
    webhooks: true,
    refreshable: true
  },
  google: {
    publishPost: false,
    publishMedia: false,
    sendMessage: false,
    readProfile: true,
    readContent: true,
    readWorkspace: true,
    webhooks: true,
    refreshable: true
  }
}

export function isConnectorProviderId(value: unknown): value is ConnectorProviderId {
  return typeof value === 'string' && (CONNECTOR_PROVIDER_IDS as readonly string[]).includes(value)
}

export function getConnectorCapabilities(provider: ConnectorProviderId): ConnectorCapabilities {
  const caps = CONNECTOR_CAPABILITIES[provider]
  if (!caps) throw new Error(`Unknown connector provider "${String(provider)}"`)
  return { ...caps }
}
