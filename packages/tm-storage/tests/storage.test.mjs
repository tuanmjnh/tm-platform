import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  appStorageCatalogId,
  assertSafeEndpointUrl,
  assertSafeObjectKey,
  createMemoryStorageAdapter,
  filterStoragePresets,
  findStoragePreset,
  mergeStorageCatalog,
  resolveStoragePresetKey,
  selectableStorageConnections,
  STORAGE_PROVIDER_PRESETS,
  StorageError,
  storagePresetCapabilities,
  storageProviderDisplayName,
  storageProviderIconFor,
  stripAppStorageCatalogId,
  toAppStorageCatalogConnection,
  UnsupportedStorageCapabilityError
} from '../dist/index.js'
import { createLocalFsStorageAdapter } from '../dist/local.js'
import { createS3CompatibleStorageAdapter } from '../dist/s3.js'
import { createSupabaseStorageAdapter } from '../dist/supabase.js'
import { createUploadThingStorageAdapter, parseUploadThingToken } from '../dist/uploadthing.js'
import { createHubStorageAdapter } from '../dist/hub.js'

// 1. Security guards: key traversal, prefix boundary, SSRF
assert.equal(assertSafeObjectKey('apps/a/file.txt', { prefix: 'apps/a' }), 'apps/a/file.txt')
for (const bad of ['../etc/passwd', 'a/%2e%2e/b', '/abs/path', 'a\\b', 'a\x00b', '']) {
  assert.throws(() => assertSafeObjectKey(bad), err => err instanceof StorageError && err.code === 'storage.invalid_key')
}
assert.throws(
  () => assertSafeObjectKey('apps/b/file.txt', { prefix: 'apps/a' }),
  err => err instanceof StorageError && err.code === 'storage.forbidden'
)

for (const ssrf of ['http://127.0.0.1:9000', 'http://169.254.169.254/latest/meta-data', 'http://10.0.0.5', 'http://localhost:9000']) {
  assert.throws(() => assertSafeEndpointUrl(ssrf), err => err instanceof StorageError && err.code === 'storage.ssrf_blocked')
}
assert.equal(assertSafeEndpointUrl('http://127.0.0.1:9000', { allowPrivate: true }).hostname, '127.0.0.1')
assert.equal(assertSafeEndpointUrl('https://acct.r2.cloudflarestorage.com').hostname, 'acct.r2.cloudflarestorage.com')

// 2. Conformance suite on Memory + Local FS
async function runConformance(adapter) {
  await adapter.upload({ key: 'docs/hello.txt', body: 'hello world', contentType: 'text/plain' })
  assert.equal(await adapter.exists('docs/hello.txt'), true)
  const statRes = await adapter.stat('docs/hello.txt')
  assert.equal(statRes?.size, 11)

  const dl = await adapter.download('docs/hello.txt')
  assert.equal(new TextDecoder().decode(dl.body), 'hello world')

  const listRes = await adapter.list({ prefix: 'docs/' })
  assert.equal(listRes.items.length, 1)
  assert.equal(listRes.items[0].key, 'docs/hello.txt')

  await adapter.copy('docs/hello.txt', 'docs/copy.txt')
  assert.equal(await adapter.exists('docs/copy.txt'), true)
  await adapter.move('docs/copy.txt', 'docs/moved.txt')
  assert.equal(await adapter.exists('docs/copy.txt'), false)
  assert.equal(await adapter.exists('docs/moved.txt'), true)

  await adapter.delete('docs/hello.txt')
  await adapter.delete('docs/moved.txt')
  assert.equal(await adapter.exists('docs/hello.txt'), false)
  await assert.rejects(() => adapter.download('docs/missing.txt'), err => err instanceof StorageError && err.code === 'storage.not_found')
}

await runConformance(createMemoryStorageAdapter())
const tempRoot = await mkdtemp(join(tmpdir(), 'tm-storage-test-'))
try {
  await runConformance(createLocalFsStorageAdapter({ rootDir: tempRoot }))
} finally {
  await rm(tempRoot, { recursive: true, force: true })
}

// 3. S3-compatible adapter (R2/S3) with mocked fetch
const calls = []
const s3 = createS3CompatibleStorageAdapter({
  id: 'cloudflare-r2',
  endpoint: 'https://acct.r2.cloudflarestorage.com',
  region: 'auto',
  bucket: 'my-bucket',
  accessKeyId: 'TEST_ACCESS_KEY_ID',
  secretAccessKey: 'TEST_SECRET_ACCESS_KEY',
  pathStyle: true,
  fetchImpl: async (url, init) => {
    calls.push({ url: String(url), method: init?.method, headers: init?.headers })
    if (String(url).includes('list-type=2')) {
      return new Response('<ListBucketResult><IsTruncated>false</IsTruncated><Contents><Key>a/b.txt</Key><Size>5</Size></Contents></ListBucketResult>', { status: 200 })
    }
    if (init?.method === 'POST' && String(url).includes('uploads=')) {
      return new Response('<InitiateMultipartUploadResult><UploadId>up-123</UploadId></InitiateMultipartUploadResult>', { status: 200 })
    }
    return new Response('ok', { status: 200, headers: { etag: '"e1"', 'content-length': '2' } })
  }
})

await s3.upload({ key: 'a/b.txt', body: 'hi', contentType: 'text/plain' })
assert.ok(calls[0].headers.authorization.startsWith('AWS4-HMAC-SHA256 '))
const s3List = await s3.list({ prefix: 'a/' })
assert.equal(s3List.items[0].key, 'a/b.txt')
const signedGet = await s3.getSignedUrl({ key: 'a/b.txt', expiresInSeconds: 120 })
assert.ok(signedGet.url.includes('X-Amz-Signature='))
const mp = await s3.createMultipartUpload('a/big.bin')
assert.equal(mp.uploadId, 'up-123')
const part = await s3.uploadPart({ key: 'a/big.bin', uploadId: mp.uploadId, partNumber: 1, body: new Uint8Array([1, 2]) })
assert.equal(part.partNumber, 1)
await s3.completeMultipartUpload({ key: 'a/big.bin', uploadId: mp.uploadId, parts: [part] })

// 4. Supabase Storage adapter reports multipartUpload: false honestly
const sb = createSupabaseStorageAdapter({
  storage: {
    from: () => ({
      upload: async (path) => ({ data: { path }, error: null }),
      download: async () => ({ data: new Uint8Array([1, 2, 3]), error: null }),
      remove: async () => ({ data: [], error: null }),
      list: async () => ({ data: [{ name: 'file.bin', metadata: { size: 3 } }], error: null }),
      createSignedUrl: async (path) => ({ data: { signedUrl: `https://sb.test/${path}?token=x` }, error: null })
    })
  }
}, { bucket: 'assets' })
assert.equal(sb.getCapabilities().multipartUpload, false)
await sb.upload({ key: 'folder/file.bin', body: new Uint8Array([1, 2, 3]) })
const sbSigned = await sb.getSignedUrl({ key: 'folder/file.bin', expiresInSeconds: 60 })
assert.ok(sbSigned.url.includes('folder/file.bin'))

// 5. Hub Storage adapter maps capabilities & rejects unsupported multipart
const hub = createHubStorageAdapter({
  storage: {
    connections: async () => [],
    listObjects: async () => ({ items: [{ id: '1', key: 'x.png', size: 10 }], hasMore: false }),
    deleteObject: async () => ({}),
    createFolder: async () => ({})
  }
}, { connectionId: 'conn-1', capabilities: { multipartUpload: false } })
assert.equal(hub.getCapabilities().multipartUpload, false)
await assert.rejects(
  () => hub.createMultipartUpload(),
  err => err instanceof UnsupportedStorageCapabilityError && err.capability === 'multipartUpload'
)

// 6. Backblaze B2 bare endpoint (no https:// scheme) normalization
const b2 = createS3CompatibleStorageAdapter({
  id: 'backblaze-b2',
  endpoint: 's3.us-west-004.backblazeb2.com',
  region: 'us-west-004',
  bucket: 'my-b2-bucket',
  accessKeyId: 'b2-key-id',
  secretAccessKey: 'b2-app-key',
  pathStyle: true,
  fetchImpl: async (url) => {
    assert.ok(String(url).startsWith('https://s3.us-west-004.backblazeb2.com/my-b2-bucket'))
    return new Response('<ListBucketResult><IsTruncated>false</IsTruncated></ListBucketResult>', { status: 200 })
  }
})
assert.equal((await b2.testConnection()).ok, true)

// 7. UploadThing token parsing & adapter
const utToken = Buffer.from(JSON.stringify({ apiKey: 'sk_live_test', appId: 'app123', regions: ['sea1'] })).toString('base64')
const parsedUt = parseUploadThingToken(utToken)
assert.equal(parsedUt.appId, 'app123')
assert.equal(parsedUt.publicBaseUrl, 'https://app123.ufs.sh')

const utDeleted = []
const ut = createUploadThingStorageAdapter({
  token: utToken,
  utapi: {
    uploadFiles: async (file) => ({ data: { key: 'ut-file-1', ufsUrl: 'https://app123.ufs.sh/f/ut-file-1', size: file.size }, error: null }),
    deleteFiles: async (keys) => { utDeleted.push(...(Array.isArray(keys) ? keys : [keys])); return { success: true } },
    getUsageInfo: async () => ({ totalBytes: 10 })
  },
  fetchImpl: async (url) => {
    assert.equal(String(url), 'https://app123.ufs.sh/f/ut-file-1')
    return new Response('ut-body', { status: 200 })
  }
})
assert.equal(ut.getCapabilities().multipartUpload, false)
const utUploaded = await ut.upload({ key: 'audio/test.mp3', body: 'ut-body', contentType: 'audio/mpeg' })
assert.equal(utUploaded.key, 'ut-file-1')
assert.equal(new TextDecoder().decode((await ut.download('uploadthing:ut-file-1')).body), 'ut-body')
await ut.delete('uploadthing:ut-file-1')
assert.deepEqual(utDeleted, ['ut-file-1'])
assert.equal((await ut.testConnection()).ok, true)

// 8. Hub-style snake_case alias resolution in storage catalog
assert.equal(findStoragePreset('backblaze_b2')?.id, 'backblaze-b2')
assert.equal(findStoragePreset('cloudflare_r2')?.id, 'cloudflare-r2')
assert.equal(findStoragePreset('storj')?.supportsCopy, false)
assert.equal(findStoragePreset('filebase')?.defaultEndpoint, 'https://s3.filebase.com')
assert.equal(findStoragePreset('uploadthing')?.protocol, 'uploadthing')

// 9. Complete catalog presets, filtering, capabilities & Hub+App catalog merge
assert.ok(STORAGE_PROVIDER_PRESETS.length >= 24)
assert.equal(new Set(STORAGE_PROVIDER_PRESETS.map(p => p.id)).size, STORAGE_PROVIDER_PRESETS.length)
assert.equal(resolveStoragePresetKey('local_project_files'), 'local-fs')
assert.equal(resolveStoragePresetKey('local_directory_handle'), 'browser-opfs')
assert.equal(resolveStoragePresetKey('tm_hub'), 'tm-hub-gateway')
assert.equal(resolveStoragePresetKey('cloudinary-media'), 'cloudinary')
assert.equal(storageProviderDisplayName('cloudflare_r2'), 'Cloudflare R2')
assert.equal(storageProviderIconFor('cloudflare_r2'), 'i-simple-icons-cloudflare')

assert.equal(storagePresetCapabilities('storj').copy, false)
assert.equal(storagePresetCapabilities('supabase-storage').multipartUpload, false)
assert.equal(storagePresetCapabilities('aws-s3').multipartUpload, true)

const localPresets = filterStoragePresets({ isLocal: true })
assert.ok(localPresets.some(p => p.id === 'local-fs'))
assert.ok(localPresets.some(p => p.id === 'minio'))
const stableS3 = filterStoragePresets({ category: 'object_s3', onlyAvailable: true })
assert.ok(stableS3.every(p => p.protocol === 's3' && p.maturity !== 'planned'))
const r2Search = filterStoragePresets({ query: 'zero-egress' })
assert.equal(r2Search[0]?.id, 'cloudflare-r2')

// App + Hub storage catalog merge & dedupe
assert.equal(appStorageCatalogId('r2-main'), 'app:r2-main')
assert.equal(stripAppStorageCatalogId('app:r2-main'), 'r2-main')

const appConn = toAppStorageCatalogConnection({
  connectionId: 'r2-main',
  providerKey: 'cloudflare_r2',
  endpoint: 'https://acct.r2.cloudflarestorage.com',
  bucket: 'studio-assets',
  hasSecret: true
})
assert.equal(appConn.connectionId, 'app:r2-main')
assert.equal(appConn.providerKey, 'cloudflare-r2')
assert.equal(appConn.capabilities.multipartUpload, true)

const mergedCatalog = mergeStorageCatalog(
  [
    {
      connectionId: 'hub-r2-dup',
      provider: 'cloudflare_r2',
      name: 'Hub R2 Dup',
      endpoint: 'https://acct.r2.cloudflarestorage.com',
      bucket: 'studio-assets',
      origin: 'own'
    },
    {
      connectionId: 'hub-sb',
      provider: 'supabase_storage',
      name: 'Hub Supabase',
      bucket: 'renders',
      origin: 'granted',
      capabilities: { multipartUpload: false }
    },
    {
      connectionId: 'hub-future',
      provider: 'future_provider',
      name: 'Future Provider'
    }
  ],
  [appConn]
)

assert.equal(mergedCatalog.length, 4)
assert.equal(mergedCatalog[0].source, 'app')
assert.equal(mergedCatalog[1].shadowed, true)
assert.equal(mergedCatalog[2].shadowed, false)
assert.equal(mergedCatalog[3].providerKey, 'future_provider')
assert.equal(mergedCatalog[3].providerName, 'future_provider')

const multipartDestinations = selectableStorageConnections(mergedCatalog, {
  requireCapability: 'multipartUpload'
})
assert.deepEqual(multipartDestinations.map(c => c.connectionId), ['app:r2-main'])

console.log('tm-storage: all conformance assertions passed')
