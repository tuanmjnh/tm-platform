import type { z } from 'zod'
import { PublicAdminClientError, PublicApiErrorSchema } from '../../common.js'
export { PublicAdminClientError, type PublicAdminErrorCode } from '../../common.js'
import {
  PublicBootstrapQuerySchema,
  PublicBootstrapResponseSchema,
  type PublicBootstrapQuery,
  type PublicBootstrapResponse
} from './bootstrap.js'
import {
  PublicBrandingResponseSchema,
  type PublicBrandingResponse
} from './branding.js'
import {
  PublicCreateInquiryRequestSchema,
  PublicCreateInquiryResponseSchema,
  type PublicCreateInquiryInput,
  type PublicCreateInquiryResponse
} from './inquiries.js'
import {
  PublicPagesQuerySchema,
  PublicPagesResponseSchema,
  type PublicPagesQuery,
  type PublicPagesResponse
} from './pages.js'
import {
  PublicPostsQuerySchema,
  PublicPostsResponseSchema,
  type PublicPostsQuery,
  type PublicPostsResponse
} from './posts.js'
import {
  PublicProductsQuerySchema,
  PublicProductsResponseSchema,
  type PublicProductsQuery,
  type PublicProductsResponse
} from './products.js'
import {
  PublicPushConfigResponseSchema,
  type PublicPushConfigResponse
} from './pushConfig.js'
import {
  PublicRedirectListResponseSchema,
  PublicRedirectLookupResponseSchema,
  PublicRedirectsQuerySchema,
  type PublicRedirectListResponse,
  type PublicRedirectLookupResponse
} from './redirects.js'

export interface PublicAdminClientOptions {
  /** Base origin (e.g. `https://admin.example.com`). Trailing slashes are trimmed. */
  baseUrl: string
  /** Optional custom `fetch` implementation (for tests, Next.js `fetch` options, or SSR instrumentation). */
  fetch?: typeof globalThis.fetch
  /** Default headers attached to every public request (must NOT contain secrets for browser clients). */
  headers?: Record<string, string>
  /** Default locale passed when per-call locale is omitted. */
  defaultLocale?: string
}

export interface PublicRequestOptions {
  signal?: AbortSignal
  headers?: Record<string, string>
}

export interface PublicAdminClient {
  getBootstrap(
    query?: PublicBootstrapQuery,
    options?: PublicRequestOptions
  ): Promise<PublicBootstrapResponse>
  getBranding(options?: PublicRequestOptions): Promise<PublicBrandingResponse>
  getPushConfig(options?: PublicRequestOptions): Promise<PublicPushConfigResponse>
  getProducts(
    query?: PublicProductsQuery,
    options?: PublicRequestOptions
  ): Promise<PublicProductsResponse>
  getPages(
    query?: PublicPagesQuery,
    options?: PublicRequestOptions
  ): Promise<PublicPagesResponse>
  getPosts(
    query?: PublicPostsQuery,
    options?: PublicRequestOptions
  ): Promise<PublicPostsResponse>
  lookupRedirect(
    path: string,
    options?: PublicRequestOptions
  ): Promise<PublicRedirectLookupResponse>
  listRedirects(options?: PublicRequestOptions): Promise<PublicRedirectListResponse>
  submitInquiry(
    input: PublicCreateInquiryInput,
    options?: PublicRequestOptions
  ): Promise<PublicCreateInquiryResponse>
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
 * Validates any outgoing or incoming public contract payload against its canonical Zod v1 schema.
 * Useful in both TM-Admin route serializers/tests and TM-Site BFF callers.
 */
export function parsePublicContract<TSchema extends z.ZodTypeAny>(
  schema: TSchema,
  payload: unknown
): z.infer<TSchema> {
  const parsed = schema.safeParse(payload)
  if (!parsed.success) {
    throw new PublicAdminClientError('Payload failed TM-Admin v1 contract validation', {
      status: 500,
      code: 'invalid_response_contract',
      cause: parsed.error
    })
  }
  return parsed.data
}

/**
 * Framework-agnostic, SSR/browser-safe client for TM-Admin `/api/v1/public/*` endpoints.
 * Automatically validates inputs and parses responses using the shared v1 Zod contracts.
 */
export function createPublicAdminClient(
  config: PublicAdminClientOptions
): PublicAdminClient {
  const cleanBase = config.baseUrl.replace(/\/+$/, '')
  const fetchFn = config.fetch ?? globalThis.fetch
  if (typeof fetchFn !== 'function') {
    throw new TypeError('globalThis.fetch is unavailable; provide a `fetch` implementation')
  }

  async function request<TSchema extends z.ZodTypeAny>(
    path: string,
    schema: TSchema,
    init: {
      method: 'GET' | 'POST'
      body?: unknown
      signal?: AbortSignal
      headers?: Record<string, string>
    }
  ): Promise<z.infer<TSchema>> {
    const headers: Record<string, string> = {
      Accept: 'application/json',
      ...config.headers,
      ...init.headers
    }
    const fetchInit: RequestInit = {
      method: init.method,
      headers,
      signal: init.signal
    }
    if (init.body !== undefined) {
      headers['Content-Type'] = headers['Content-Type'] ?? 'application/json'
      fetchInit.body = JSON.stringify(init.body)
    }

    const res = await fetchFn(`${cleanBase}${path}`, fetchInit)
    let json: unknown
    try {
      json = await res.json()
    } catch (err) {
      throw new PublicAdminClientError(
        `TM-Admin public API returned invalid JSON (HTTP ${res.status})`,
        { status: res.status, code: 'invalid_json', cause: err }
      )
    }

    if (!res.ok) {
      const parsedErr = PublicApiErrorSchema.safeParse(json)
      throw new PublicAdminClientError(
        parsedErr.success
          ? parsedErr.data.error
          : `TM-Admin public API failed with HTTP ${res.status}`,
        {
          status: res.status,
          code: 'http_error',
          details: parsedErr.success ? parsedErr.data.details : undefined
        }
      )
    }

    return parsePublicContract(schema, json)
  }

  const applyLocale = (locale?: string): string | undefined =>
    locale ?? config.defaultLocale

  return {
    getBootstrap(query = {}, options) {
      const parsedQuery = PublicBootstrapQuerySchema.safeParse({
        locale: applyLocale(query.locale)
      })
      if (!parsedQuery.success) {
        return Promise.reject(
          new PublicAdminClientError('Invalid bootstrap query parameters', {
            status: 400,
            code: 'invalid_request_input',
            cause: parsedQuery.error
          })
        )
      }
      const qs = buildQuerySuffix(parsedQuery.data)
      return request(`/api/v1/public/bootstrap${qs}`, PublicBootstrapResponseSchema, {
        method: 'GET',
        ...options
      })
    },

    getBranding(options) {
      return request('/api/v1/public/branding', PublicBrandingResponseSchema, {
        method: 'GET',
        ...options
      })
    },

    getPushConfig(options) {
      return request('/api/v1/public/push-config', PublicPushConfigResponseSchema, {
        method: 'GET',
        ...options
      })
    },

    getProducts(query = {}, options) {
      const parsedQuery = PublicProductsQuerySchema.safeParse({
        ...query,
        locale: applyLocale(query.locale)
      })
      if (!parsedQuery.success) {
        return Promise.reject(
          new PublicAdminClientError('Invalid products query parameters', {
            status: 400,
            code: 'invalid_request_input',
            cause: parsedQuery.error
          })
        )
      }
      const qs = buildQuerySuffix(parsedQuery.data)
      return request(`/api/v1/public/products${qs}`, PublicProductsResponseSchema, {
        method: 'GET',
        ...options
      })
    },

    getPages(query = {}, options) {
      const parsedQuery = PublicPagesQuerySchema.safeParse({
        ...query,
        locale: applyLocale(query.locale)
      })
      if (!parsedQuery.success) {
        return Promise.reject(
          new PublicAdminClientError('Invalid pages query parameters', {
            status: 400,
            code: 'invalid_request_input',
            cause: parsedQuery.error
          })
        )
      }
      const qs = buildQuerySuffix(parsedQuery.data)
      return request(`/api/v1/public/pages${qs}`, PublicPagesResponseSchema, {
        method: 'GET',
        ...options
      })
    },

    getPosts(query = {}, options) {
      const parsedQuery = PublicPostsQuerySchema.safeParse({
        ...query,
        locale: applyLocale(query.locale)
      })
      if (!parsedQuery.success) {
        return Promise.reject(
          new PublicAdminClientError('Invalid posts query parameters', {
            status: 400,
            code: 'invalid_request_input',
            cause: parsedQuery.error
          })
        )
      }
      const qs = buildQuerySuffix(parsedQuery.data)
      return request(`/api/v1/public/posts${qs}`, PublicPostsResponseSchema, {
        method: 'GET',
        ...options
      })
    },

    lookupRedirect(path, options) {
      const trimmed = path.trim()
      if (!trimmed) {
        return Promise.reject(
          new PublicAdminClientError('Redirect path must not be empty', {
            status: 400,
            code: 'invalid_request_input'
          })
        )
      }
      const parsedQuery = PublicRedirectsQuerySchema.safeParse({ path: trimmed })
      if (!parsedQuery.success) {
        return Promise.reject(
          new PublicAdminClientError('Invalid redirect query path', {
            status: 400,
            code: 'invalid_request_input',
            cause: parsedQuery.error
          })
        )
      }
      const qs = buildQuerySuffix(parsedQuery.data)
      return request(`/api/v1/public/redirects${qs}`, PublicRedirectLookupResponseSchema, {
        method: 'GET',
        ...options
      })
    },

    listRedirects(options) {
      return request('/api/v1/public/redirects', PublicRedirectListResponseSchema, {
        method: 'GET',
        ...options
      })
    },

    submitInquiry(input, options) {
      const parsed = PublicCreateInquiryRequestSchema.safeParse(input)
      if (!parsed.success) {
        return Promise.reject(
          new PublicAdminClientError('Invalid inquiry submission payload', {
            status: 400,
            code: 'invalid_request_input',
            details: parsed.error.flatten().fieldErrors as Record<string, string[]>,
            cause: parsed.error
          })
        )
      }
      return request('/api/v1/public/inquiries', PublicCreateInquiryResponseSchema, {
        method: 'POST',
        body: parsed.data,
        ...options
      })
    }
  }
}
