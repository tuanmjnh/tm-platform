import type { z } from 'zod'
import { PublicAdminClientError, PublicApiErrorSchema } from '../../common.js'
import { parsePublicContract, type PublicRequestOptions } from '../../public/v1/client.js'
import {
  ServiceCatalogQuerySchema,
  ServiceCatalogResponseSchema,
  type ServiceCatalogQuery,
  type ServiceCatalogResponse
} from './catalog.js'
import {
  ServiceOrdersQuerySchema,
  ServiceOrdersResponseSchema,
  type ServiceOrdersQuery,
  type ServiceOrdersResponse
} from './orders.js'
import {
  ServiceSummaryResponseSchema,
  type ServiceSummaryResponse
} from './summary.js'

export interface ServiceAdminClientOptions {
  /** Base origin (e.g. `https://admin.example.com`). */
  baseUrl: string
  /** Server-only `X-Service-Key` credential passed explicitly by caller (never read from env automatically). */
  serviceKey?: string
  /** Optional Bearer token fallback for authenticated admin service calls. */
  bearerToken?: string
  /** Optional custom `fetch` implementation. */
  fetch?: typeof globalThis.fetch
  /** Extra default headers. */
  headers?: Record<string, string>
}

export interface ServiceAdminClient {
  getCatalog(
    query?: ServiceCatalogQuery,
    options?: PublicRequestOptions
  ): Promise<ServiceCatalogResponse>
  getSummary(options?: PublicRequestOptions): Promise<ServiceSummaryResponse>
  getOrders(
    query?: ServiceOrdersQuery,
    options?: PublicRequestOptions
  ): Promise<ServiceOrdersResponse>
}

function buildQuerySuffix(params: Record<string, string | number | undefined>): string {
  const qs = new URLSearchParams()
  for (const [key, val] of Object.entries(params)) {
    if (val === undefined || val === null || val === '') continue
    qs.set(key, String(val))
  }
  const encoded = qs.toString()
  return encoded ? `?${encoded}` : ''
}

/**
 * Server-to-server authenticated client for TM-Admin `/api/v1/service/*` endpoints.
 * Requires an explicit `serviceKey` or `bearerToken` parameter; never call from browser components.
 */
export function createServiceAdminClient(
  config: ServiceAdminClientOptions
): ServiceAdminClient {
  if (!config.serviceKey?.trim() && !config.bearerToken?.trim()) {
    throw new PublicAdminClientError(
      'ServiceAdminClient requires either `serviceKey` or `bearerToken`',
      { status: 401, code: 'invalid_request_input' }
    )
  }

  const cleanBase = config.baseUrl.replace(/\/+$/, '')
  const fetchFn = config.fetch ?? globalThis.fetch
  if (typeof fetchFn !== 'function') {
    throw new TypeError('globalThis.fetch is unavailable; provide a `fetch` implementation')
  }

  async function request<TSchema extends z.ZodTypeAny>(
    path: string,
    schema: TSchema,
    options?: PublicRequestOptions
  ): Promise<z.infer<TSchema>> {
    const headers: Record<string, string> = {
      Accept: 'application/json',
      ...config.headers,
      ...options?.headers
    }
    if (config.serviceKey?.trim()) {
      headers['X-Service-Key'] = config.serviceKey.trim()
    } else if (config.bearerToken?.trim()) {
      headers.Authorization = `Bearer ${config.bearerToken.trim()}`
    }

    const res = await fetchFn(`${cleanBase}${path}`, {
      method: 'GET',
      headers,
      signal: options?.signal
    })

    let json: unknown
    try {
      json = await res.json()
    } catch (err) {
      throw new PublicAdminClientError(
        `TM-Admin service API returned invalid JSON (HTTP ${res.status})`,
        { status: res.status, code: 'invalid_json', cause: err }
      )
    }

    if (!res.ok) {
      const parsedErr = PublicApiErrorSchema.safeParse(json)
      throw new PublicAdminClientError(
        parsedErr.success
          ? parsedErr.data.error
          : `TM-Admin service API failed with HTTP ${res.status}`,
        {
          status: res.status,
          code: 'http_error',
          details: parsedErr.success ? parsedErr.data.details : undefined
        }
      )
    }

    return parsePublicContract(schema, json)
  }

  return {
    getCatalog(query = {}, options) {
      const parsedQuery = ServiceCatalogQuerySchema.safeParse(query)
      if (!parsedQuery.success) {
        return Promise.reject(
          new PublicAdminClientError('Invalid service catalog query parameters', {
            status: 400,
            code: 'invalid_request_input',
            cause: parsedQuery.error
          })
        )
      }
      const qs = buildQuerySuffix(parsedQuery.data)
      return request(`/api/v1/service/catalog${qs}`, ServiceCatalogResponseSchema, options)
    },

    getSummary(options) {
      return request('/api/v1/service/summary', ServiceSummaryResponseSchema, options)
    },

    getOrders(query = {}, options) {
      const parsedQuery = ServiceOrdersQuerySchema.safeParse(query)
      if (!parsedQuery.success) {
        return Promise.reject(
          new PublicAdminClientError('Invalid service orders query parameters', {
            status: 400,
            code: 'invalid_request_input',
            cause: parsedQuery.error
          })
        )
      }
      const qs = buildQuerySuffix(parsedQuery.data)
      return request(`/api/v1/service/orders${qs}`, ServiceOrdersResponseSchema, options)
    }
  }
}
