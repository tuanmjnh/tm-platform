import type { ConnectorFetch } from './http.js'

export type ConnectorProviderId =
  | 'facebook'
  | 'zalo'
  | 'tiktok'
  | 'telegram'
  | 'notion'
  | 'github'
  | 'google'

export type ConnectorAuthKind =
  | 'oauth2'
  | 'oauth2_pkce'
  | 'static_token'
  | 'app_installation'
  | 'service_account'
  | 'oidc'

export type ConnectorHttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export type ConnectorQueryValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | Array<string | number>

export interface ConnectorCapabilities {
  publishPost: boolean
  publishMedia: boolean
  sendMessage: boolean
  readProfile: boolean
  readContent: boolean
  readWorkspace: boolean
  webhooks: boolean
  refreshable: boolean
}

export interface ConnectorTokens {
  accessToken: string
  refreshToken?: string
  tokenType?: string
  scopes?: string[]
  expiresAt?: string
  refreshExpiresAt?: string
  idToken?: string
}

export interface ConnectorConnection {
  provider: ConnectorProviderId
  externalAccountId: string
  displayName?: string
  tokens: ConnectorTokens
  metadata?: Record<string, unknown>
  connectedAt: string
}

export interface ConnectorProfile {
  id: string
  name?: string
  username?: string
}

export interface ConnectorAuthorizeInput {
  redirectUri: string
  state: string
  authKind?: ConnectorAuthKind
  codeVerifier?: string
  codeChallenge?: string
  scopes?: string[]
  accessType?: 'offline' | 'online'
  prompt?: string
  loginHint?: string
  hd?: string
  nonce?: string
  includeGrantedScopes?: boolean
  extraParams?: Record<string, string | undefined>
}

export interface ConnectorExchangeCodeInput {
  code: string
  redirectUri: string
  codeVerifier?: string
}

export interface ConnectorWebhookInput {
  headers: Record<string, string | undefined>
  rawBody: string | Uint8Array
  secret: string
}

export interface ConnectorRequestInput {
  connection: ConnectorConnection
  baseUrl?: string
  path: string
  method?: ConnectorHttpMethod
  query?: Record<string, ConnectorQueryValue>
  body?: unknown
}

export interface ConnectorDriver {
  readonly id: ConnectorProviderId
  readonly authKinds: readonly ConnectorAuthKind[]
  readonly allowedHosts: readonly string[]
  getCapabilities(): ConnectorCapabilities
  buildAuthorizeUrl?(input: ConnectorAuthorizeInput): Promise<string> | string
  exchangeCode?(input: ConnectorExchangeCodeInput): Promise<ConnectorTokens>
  refreshTokens?(current: ConnectorTokens): Promise<ConnectorTokens>
  revoke?(connection: ConnectorConnection): Promise<void>
  getProfile?(accessToken: string): Promise<ConnectorProfile>
  verifyWebhook?(input: ConnectorWebhookInput): Promise<boolean>
  request?<T = unknown>(input: ConnectorRequestInput): Promise<T>
}

export interface ConnectorDriverOptions {
  fetch?: ConnectorFetch
}
