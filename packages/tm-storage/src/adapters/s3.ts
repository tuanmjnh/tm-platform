import { StorageError } from '../errors.js'
import { assertSafeEndpointUrl, assertSafeObjectKey, toUint8Array } from '../security.js'
import type {
  StorageAdapter,
  StorageCapabilities,
  StorageDiagnostics,
  StorageDownloadResult,
  StorageListInput,
  StorageListResult,
  StorageMultipartInitResult,
  StorageMultipartPart,
  StorageObjectMetadata,
  StorageSignedUrlInput,
  StorageSignedUrlResult,
  StorageUploadInput
} from '../types.js'

export interface S3CompatibleStorageOptions {
  id?: string
  endpoint: string
  region?: string
  bucket: string
  accessKeyId: string
  secretAccessKey: string
  sessionToken?: string
  pathStyle?: boolean
  prefix?: string
  allowPrivateEndpoint?: boolean
  timeoutMs?: number
  fetchImpl?: typeof fetch
  now?: () => Date
}

function toHex(bytes: ArrayBuffer | Uint8Array): string {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes)
  let out = ''
  for (const b of arr) out += b.toString(16).padStart(2, '0')
  return out
}

async function sha256Hex(data: Uint8Array | string): Promise<string> {
  const bytes = typeof data === 'string' ? new TextEncoder().encode(data) : data
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes as BufferSource)
  return toHex(digest)
}

async function hmacSha256(key: Uint8Array | string, data: string): Promise<Uint8Array> {
  const rawKey = typeof key === 'string' ? new TextEncoder().encode(key) : key
  const cryptoKey = await globalThis.crypto.subtle.importKey(
    'raw',
    rawKey as BufferSource,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const sig = await globalThis.crypto.subtle.sign('HMAC', cryptoKey, new TextEncoder().encode(data))
  return new Uint8Array(sig)
}

async function deriveSigningKey(secretAccessKey: string, dateStamp: string, region: string): Promise<Uint8Array> {
  const kDate = await hmacSha256(`AWS4${secretAccessKey}`, dateStamp)
  const kRegion = await hmacSha256(kDate, region)
  const kService = await hmacSha256(kRegion, 's3')
  return hmacSha256(kService, 'aws4_request')
}

function encodeRfc3986(value: string): string {
  return encodeURIComponent(value).replace(/[!'()*]/g, c => `%${c.charCodeAt(0).toString(16).toUpperCase()}`)
}

function encodeS3Path(key: string): string {
  return key.split('/').map(encodeRfc3986).join('/')
}

function formatAmzDate(date: Date): { amzDate: string; dateStamp: string } {
  const iso = date.toISOString().replace(/[:-]|\.\d{3}/g, '')
  return { amzDate: iso, dateStamp: iso.slice(0, 8) }
}

function decodeXmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, '\'')
}

function extractXmlTags(xml: string, tag: string): string[] {
  const re = new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`, 'g')
  const out: string[] = []
  let m: RegExpExecArray | null
  while ((m = re.exec(xml)) !== null) out.push(m[1] ?? '')
  return out
}

function extractXmlTag(xml: string, tag: string): string | undefined {
  const match = xml.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`))
  return match?.[1] ? decodeXmlEntities(match[1]) : undefined
}

/**
 * Zero-dependency WebCrypto SigV4 + fetch adapter for AWS S3, Cloudflare R2,
 * MinIO, Wasabi, Backblaze B2 S3, DigitalOcean Spaces, and other S3 endpoints.
 */
export function createS3CompatibleStorageAdapter(options: S3CompatibleStorageOptions): StorageAdapter {
  const id = options.id ?? 's3-compatible'
  const region = options.region ?? 'us-east-1'
  const pathStyle = options.pathStyle !== false
  const timeoutMs = options.timeoutMs ?? 60_000
  const fetchImpl = options.fetchImpl ?? globalThis.fetch
  const nowFn = options.now ?? (() => new Date())
  const rawEndpoint = options.endpoint.trim().replace(/\/+$/, '')
  const normalizedEndpoint = /^[a-z][a-z0-9+.-]*:\/\//i.test(rawEndpoint)
    ? rawEndpoint
    : `https://${rawEndpoint}`
  const baseUrl = assertSafeEndpointUrl(normalizedEndpoint, { allowPrivate: options.allowPrivateEndpoint })

  if (!options.bucket || !options.accessKeyId || !options.secretAccessKey) {
    throw new StorageError('storage.invalid_config', 'S3 adapter requires bucket, accessKeyId, and secretAccessKey', {
      providerId: id
    })
  }

  const capabilities: StorageCapabilities = {
    upload: true,
    download: true,
    delete: true,
    list: true,
    stat: true,
    signedUrl: true,
    directUpload: true,
    multipartUpload: true,
    streaming: false,
    copy: true,
    move: true,
    metadata: true,
    versioning: false,
    resumableUpload: false,
    checksums: true,
    multipartConstraints: {
      minPartSizeBytes: 5 * 1024 * 1024,
      maxPartSizeBytes: 5 * 1024 * 1024 * 1024,
      maxParts: 10_000
    },
    provenance: 'adapter-known'
  }

  function buildTargetUrl(key?: string, query?: Record<string, string | undefined>): URL {
    const u = new URL(baseUrl.toString())
    const cleanBase = u.pathname.replace(/\/+$/, '')
    const encodedKey = key ? encodeS3Path(key) : ''
    if (pathStyle) {
      u.pathname = encodedKey
        ? `${cleanBase}/${encodeRfc3986(options.bucket)}/${encodedKey}`
        : `${cleanBase}/${encodeRfc3986(options.bucket)}`
    } else {
      u.hostname = `${options.bucket}.${u.hostname}`
      u.pathname = encodedKey ? `${cleanBase}/${encodedKey}` : `${cleanBase}/`
    }
    if (query) {
      for (const [k, v] of Object.entries(query)) {
        if (v !== undefined) u.searchParams.set(k, v)
      }
    }
    return u
  }

  function canonicalQueryString(url: URL): string {
    return Array.from(url.searchParams.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${encodeRfc3986(k)}=${encodeRfc3986(v)}`)
      .join('&')
  }

  async function signedFetch(
    method: string,
    url: URL,
    opts: { headers?: Record<string, string>; body?: Uint8Array | string; signal?: AbortSignal } = {}
  ): Promise<Response> {
    const date = nowFn()
    const { amzDate, dateStamp } = formatAmzDate(date)
    const bodyBytes = opts.body !== undefined
      ? (typeof opts.body === 'string' ? new TextEncoder().encode(opts.body) : opts.body)
      : new Uint8Array(0)
    const payloadHash = await sha256Hex(bodyBytes)

    const headers: Record<string, string> = {
      host: url.host,
      'x-amz-date': amzDate,
      'x-amz-content-sha256': payloadHash,
      ...(options.sessionToken ? { 'x-amz-security-token': options.sessionToken } : {}),
      ...(opts.headers ?? {})
    }

    const signedHeaderKeys = Object.keys(headers).map(k => k.toLowerCase()).sort()
    const canonicalHeaders = signedHeaderKeys
      .map(k => {
        const origKey = Object.keys(headers).find(h => h.toLowerCase() === k)!
        return `${k}:${String(headers[origKey]).trim()}\n`
      })
      .join('')
    const signedHeaders = signedHeaderKeys.join(';')
    const canonicalRequest = [
      method.toUpperCase(),
      url.pathname || '/',
      canonicalQueryString(url),
      canonicalHeaders,
      signedHeaders,
      payloadHash
    ].join('\n')

    const scope = `${dateStamp}/${region}/s3/aws4_request`
    const stringToSign = ['AWS4-HMAC-SHA256', amzDate, scope, await sha256Hex(canonicalRequest)].join('\n')
    const signingKey = await deriveSigningKey(options.secretAccessKey, dateStamp, region)
    const signature = toHex(await hmacSha256(signingKey, stringToSign))

    headers.authorization = `AWS4-HMAC-SHA256 Credential=${options.accessKeyId}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`

    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    const signal = opts.signal ? AbortSignal.any([opts.signal, controller.signal]) : controller.signal

    try {
      const res = await fetchImpl(url.toString(), {
        method,
        headers,
        body: bodyBytes.byteLength > 0 ? (bodyBytes as BodyInit) : undefined,
        signal
      })
      return res
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') {
        throw new StorageError('storage.timeout', `S3 request timed out after ${timeoutMs}ms`, {
          providerId: id,
          retryable: true,
          cause: err
        })
      }
      throw new StorageError('storage.network', String((err as Error)?.message || 'S3 network failure'), {
        providerId: id,
        retryable: true,
        cause: err
      })
    } finally {
      clearTimeout(timer)
    }
  }

  function mapHttpError(res: Response, key?: string): StorageError {
    if (res.status === 404) return new StorageError('storage.not_found', `Object "${key || ''}" not found`, { providerId: id, status: 404 })
    if (res.status === 401) return new StorageError('storage.auth_failed', 'S3 authentication failed', { providerId: id, status: 401 })
    if (res.status === 403) return new StorageError('storage.forbidden', 'S3 access denied', { providerId: id, status: 403 })
    return new StorageError('storage.unknown', `S3 HTTP ${res.status}`, { providerId: id, status: res.status, retryable: res.status >= 500 })
  }

  async function presign(method: 'GET' | 'PUT', input: StorageSignedUrlInput): Promise<StorageSignedUrlResult> {
    const safeKey = assertSafeObjectKey(input.key, { prefix: options.prefix })
    const expires = Math.max(1, Math.min(input.expiresInSeconds ?? 300, 604_800))
    const date = nowFn()
    const { amzDate, dateStamp } = formatAmzDate(date)
    const scope = `${dateStamp}/${region}/s3/aws4_request`

    const url = buildTargetUrl(safeKey, {
      'X-Amz-Algorithm': 'AWS4-HMAC-SHA256',
      'X-Amz-Credential': `${options.accessKeyId}/${scope}`,
      'X-Amz-Date': amzDate,
      'X-Amz-Expires': String(expires),
      'X-Amz-SignedHeaders': 'host'
    })

    const canonicalRequest = [
      method,
      url.pathname || '/',
      canonicalQueryString(url),
      `host:${url.host}\n`,
      'host',
      'UNSIGNED-PAYLOAD'
    ].join('\n')

    const stringToSign = ['AWS4-HMAC-SHA256', amzDate, scope, await sha256Hex(canonicalRequest)].join('\n')
    const signingKey = await deriveSigningKey(options.secretAccessKey, dateStamp, region)
    const signature = toHex(await hmacSha256(signingKey, stringToSign))
    url.searchParams.set('X-Amz-Signature', signature)

    return {
      url: url.toString(),
      method,
      expiresAt: new Date(date.getTime() + expires * 1000).toISOString(),
      headers: input.contentType ? { 'content-type': input.contentType } : undefined
    }
  }

  return {
    id,
    protocol: 's3',
    getCapabilities: () => capabilities,
    async upload(input: StorageUploadInput): Promise<StorageObjectMetadata> {
      const safeKey = assertSafeObjectKey(input.key, { prefix: options.prefix })
      const bytes = toUint8Array(input.body)
      const headers: Record<string, string> = {}
      if (input.contentType) headers['content-type'] = input.contentType
      if (input.cacheControl) headers['cache-control'] = input.cacheControl
      for (const [k, v] of Object.entries(input.metadata ?? {})) {
        headers[`x-amz-meta-${k.toLowerCase()}`] = v
      }
      const res = await signedFetch('PUT', buildTargetUrl(safeKey), { headers, body: bytes, signal: input.signal })
      if (!res.ok) throw mapHttpError(res, safeKey)
      return {
        key: safeKey,
        size: bytes.byteLength,
        contentType: input.contentType,
        etag: res.headers.get('etag') ?? undefined,
        metadata: input.metadata
      }
    },
    async download(key: string, opts?: { signal?: AbortSignal }): Promise<StorageDownloadResult> {
      const safeKey = assertSafeObjectKey(key, { prefix: options.prefix })
      const res = await signedFetch('GET', buildTargetUrl(safeKey), { signal: opts?.signal })
      if (!res.ok) throw mapHttpError(res, safeKey)
      const buf = new Uint8Array(await res.arrayBuffer())
      return {
        key: safeKey,
        body: buf,
        size: buf.byteLength,
        contentType: res.headers.get('content-type') ?? undefined,
        etag: res.headers.get('etag') ?? undefined
      }
    },
    async delete(key: string, opts?: { signal?: AbortSignal }): Promise<void> {
      const safeKey = assertSafeObjectKey(key, { prefix: options.prefix })
      const res = await signedFetch('DELETE', buildTargetUrl(safeKey), { signal: opts?.signal })
      if (!res.ok && res.status !== 204 && res.status !== 404) throw mapHttpError(res, safeKey)
    },
    async list(input: StorageListInput = {}): Promise<StorageListResult> {
      const url = buildTargetUrl(undefined, {
        'list-type': '2',
        prefix: input.prefix,
        'continuation-token': input.cursor,
        'max-keys': input.limit !== undefined ? String(input.limit) : undefined
      })
      const res = await signedFetch('GET', url, { signal: input.signal })
      if (!res.ok) throw mapHttpError(res)
      const xml = await res.text()
      const items: StorageObjectMetadata[] = extractXmlTags(xml, 'Contents').map(block => ({
        key: extractXmlTag(block, 'Key') ?? '',
        size: Number(extractXmlTag(block, 'Size') ?? 0),
        etag: extractXmlTag(block, 'ETag'),
        lastModified: extractXmlTag(block, 'LastModified')
      }))
      const prefixes = extractXmlTags(xml, 'CommonPrefixes').map(b => extractXmlTag(b, 'Prefix') ?? '').filter(Boolean)
      const nextCursor = extractXmlTag(xml, 'NextContinuationToken')
      const isTruncated = extractXmlTag(xml, 'IsTruncated') === 'true'
      return { items, prefixes, nextCursor, hasMore: isTruncated }
    },
    async stat(key: string, opts?: { signal?: AbortSignal }): Promise<StorageObjectMetadata | null> {
      const safeKey = assertSafeObjectKey(key, { prefix: options.prefix })
      const res = await signedFetch('HEAD', buildTargetUrl(safeKey), { signal: opts?.signal })
      if (res.status === 404) return null
      if (!res.ok) throw mapHttpError(res, safeKey)
      return {
        key: safeKey,
        size: Number(res.headers.get('content-length') ?? 0),
        contentType: res.headers.get('content-type') ?? undefined,
        etag: res.headers.get('etag') ?? undefined,
        lastModified: res.headers.get('last-modified') ?? undefined
      }
    },
    async exists(key: string, opts?: { signal?: AbortSignal }): Promise<boolean> {
      return (await this.stat(key, opts)) !== null
    },
    getSignedUrl: input => presign('GET', input),
    getUploadUrl: input => presign('PUT', input),
    async copy(sourceKey: string, destinationKey: string, opts?: { signal?: AbortSignal }): Promise<StorageObjectMetadata> {
      const src = assertSafeObjectKey(sourceKey, { prefix: options.prefix })
      const dst = assertSafeObjectKey(destinationKey, { prefix: options.prefix })
      const res = await signedFetch('PUT', buildTargetUrl(dst), {
        headers: { 'x-amz-copy-source': `/${encodeRfc3986(options.bucket)}/${encodeS3Path(src)}` },
        signal: opts?.signal
      })
      if (!res.ok) throw mapHttpError(res, dst)
      return { key: dst, size: 0 }
    },
    async move(sourceKey: string, destinationKey: string, opts?: { signal?: AbortSignal }): Promise<StorageObjectMetadata> {
      const meta = await this.copy!(sourceKey, destinationKey, opts)
      await this.delete(sourceKey, opts)
      return meta
    },
    async createMultipartUpload(key: string, opts?: { contentType?: string; signal?: AbortSignal }): Promise<StorageMultipartInitResult> {
      const safeKey = assertSafeObjectKey(key, { prefix: options.prefix })
      const res = await signedFetch('POST', buildTargetUrl(safeKey, { uploads: '' }), {
        headers: opts?.contentType ? { 'content-type': opts.contentType } : undefined,
        signal: opts?.signal
      })
      if (!res.ok) throw mapHttpError(res, safeKey)
      const xml = await res.text()
      const uploadId = extractXmlTag(xml, 'UploadId')
      if (!uploadId) throw new StorageError('storage.unknown', 'Missing UploadId in S3 response', { providerId: id })
      return { uploadId, key: safeKey }
    },
    async uploadPart(input): Promise<StorageMultipartPart> {
      const safeKey = assertSafeObjectKey(input.key, { prefix: options.prefix })
      const res = await signedFetch(
        'PUT',
        buildTargetUrl(safeKey, { partNumber: String(input.partNumber), uploadId: input.uploadId }),
        { body: input.body, signal: input.signal }
      )
      if (!res.ok) throw mapHttpError(res, safeKey)
      return { partNumber: input.partNumber, etag: res.headers.get('etag') ?? '' }
    },
    async completeMultipartUpload(input): Promise<StorageObjectMetadata> {
      const safeKey = assertSafeObjectKey(input.key, { prefix: options.prefix })
      const partsXml = [...input.parts]
        .sort((a, b) => a.partNumber - b.partNumber)
        .map(p => `<Part><PartNumber>${p.partNumber}</PartNumber><ETag>${p.etag}</ETag></Part>`)
        .join('')
      const body = `<CompleteMultipartUpload>${partsXml}</CompleteMultipartUpload>`
      const res = await signedFetch('POST', buildTargetUrl(safeKey, { uploadId: input.uploadId }), {
        headers: { 'content-type': 'application/xml' },
        body,
        signal: input.signal
      })
      if (!res.ok) throw mapHttpError(res, safeKey)
      return { key: safeKey, size: 0 }
    },
    async abortMultipartUpload(input): Promise<void> {
      const safeKey = assertSafeObjectKey(input.key, { prefix: options.prefix })
      const res = await signedFetch('DELETE', buildTargetUrl(safeKey, { uploadId: input.uploadId }), {
        signal: input.signal
      })
      if (!res.ok && res.status !== 204) throw mapHttpError(res, safeKey)
    },
    async testConnection(opts?: { signal?: AbortSignal }): Promise<StorageDiagnostics> {
      const started = Date.now()
      try {
        await this.list({ limit: 1, signal: opts?.signal })
        return { status: 'healthy', ok: true, checkedAt: nowFn().toISOString(), latencyMs: Date.now() - started }
      } catch (err) {
        const sErr = err instanceof StorageError ? err : new StorageError('storage.unknown', String(err))
        return {
          status: sErr.code === 'storage.auth_failed' || sErr.code === 'storage.forbidden' ? 'auth_failed' : 'offline',
          ok: false,
          checkedAt: nowFn().toISOString(),
          latencyMs: Date.now() - started,
          errorCode: sErr.code,
          message: sErr.message
        }
      }
    },
    async healthCheck(opts?: { signal?: AbortSignal }): Promise<StorageDiagnostics> {
      return this.testConnection!(opts)
    }
  }
}
