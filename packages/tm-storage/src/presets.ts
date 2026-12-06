import type { StorageCapabilities } from './types.js'

export type StorageProviderProtocol =
  | 's3'
  | 'supabase'
  | 'local'
  | 'uploadthing'
  | 'gcs'
  | 'azure'
  | 'firebase'
  | 'hub'
  | 'cloudinary'
  | 'bunny'
  | 'vercel'
  | 'opfs'
  | 'custom'

export type StorageProviderCategory =
  | 'object_s3'
  | 'managed_cloud'
  | 'media_cdn'
  | 'local'
  | 'hub'

export type StorageConfigFieldKey =
  | 'endpoint'
  | 'bucket'
  | 'region'
  | 'prefix'
  | 'accessKeyId'
  | 'secretAccessKey'
  | 'token'
  | 'rootDir'
  | 'pathStyle'
  | 'allowPrivateEndpoint'

export interface StorageConfigFieldSpec {
  key: StorageConfigFieldKey
  label: string
  type: 'text' | 'secret' | 'url' | 'boolean'
  required: boolean
  secret?: boolean
  placeholder?: string
  envHint?: string
  description?: string
}

export interface StorageProviderPreset {
  id: string
  name: string
  protocol: StorageProviderProtocol
  category: StorageProviderCategory
  vendor: string
  icon: string
  defaultEndpoint?: string
  endpointPlaceholder?: string
  pathStyle?: boolean
  defaultRegion?: string
  defaultPrefix?: string
  supportsCopy?: boolean
  requiresEndpoint: boolean
  requiresBucket: boolean
  requiresCredentials: boolean
  credentialPlaceholder?: string
  envHint?: string | null
  isLocal?: boolean
  allowPrivateEndpointRecommended?: boolean
  capabilities: Partial<StorageCapabilities>
  docsUrl: string
  description: string
  maturity: 'stable' | 'beta' | 'planned'
  featured?: boolean
  aliases?: readonly string[]
  configFields?: readonly StorageConfigFieldSpec[]
}

const S3_STANDARD_CAPS: Partial<StorageCapabilities> = {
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
  checksums: false,
  provenance: 'adapter-known'
}

const S3_CONFIG_FIELDS: readonly StorageConfigFieldSpec[] = [
  {
    key: 'endpoint',
    label: 'S3 Endpoint URL',
    type: 'url',
    required: true,
    placeholder: 'https://s3.us-east-1.amazonaws.com'
  },
  {
    key: 'bucket',
    label: 'Bucket Name',
    type: 'text',
    required: true,
    placeholder: 'my-app-assets'
  },
  {
    key: 'region',
    label: 'Region',
    type: 'text',
    required: false,
    placeholder: 'us-east-1'
  },
  {
    key: 'prefix',
    label: 'Key Prefix',
    type: 'text',
    required: false,
    placeholder: 'uploads/'
  },
  {
    key: 'accessKeyId',
    label: 'Access Key ID',
    type: 'text',
    required: true,
    placeholder: 'AKIA...'
  },
  {
    key: 'secretAccessKey',
    label: 'Secret Access Key',
    type: 'secret',
    required: true,
    secret: true,
    envHint: 'S3_SECRET_ACCESS_KEY'
  }
]

/**
 * Canonical catalog of object, media-CDN, managed-cloud, local, and Hub storage presets
 * for TM applications. Capability defaults match the built-in protocol adapters honestly.
 */
export const STORAGE_PROVIDER_PRESETS: readonly StorageProviderPreset[] = [
  {
    id: 'aws-s3',
    name: 'Amazon S3',
    protocol: 's3',
    category: 'object_s3',
    vendor: 'AWS',
    icon: 'i-simple-icons-amazonaws',
    endpointPlaceholder: 'https://s3.us-east-1.amazonaws.com',
    pathStyle: false,
    defaultRegion: 'us-east-1',
    defaultPrefix: 'uploads/',
    supportsCopy: true,
    requiresEndpoint: true,
    requiresBucket: true,
    requiresCredentials: true,
    credentialPlaceholder: 'env:AWS_SECRET_ACCESS_KEY',
    envHint: 'AWS_SECRET_ACCESS_KEY',
    isLocal: false,
    capabilities: { ...S3_STANDARD_CAPS },
    docsUrl: 'https://docs.aws.amazon.com/s3/',
    description: 'Standard AWS S3 object storage supporting multipart uploads, SigV4 signed grants, and object copy.',
    maturity: 'stable',
    featured: true,
    aliases: ['aws_s3', 's3'],
    configFields: S3_CONFIG_FIELDS
  },
  {
    id: 'cloudflare-r2',
    name: 'Cloudflare R2',
    protocol: 's3',
    category: 'object_s3',
    vendor: 'Cloudflare',
    icon: 'i-simple-icons-cloudflare',
    endpointPlaceholder: 'https://<account_id>.r2.cloudflarestorage.com',
    pathStyle: true,
    defaultRegion: 'auto',
    defaultPrefix: 'uploads/',
    supportsCopy: true,
    requiresEndpoint: true,
    requiresBucket: true,
    requiresCredentials: true,
    credentialPlaceholder: 'env:R2_SECRET_ACCESS_KEY',
    envHint: 'R2_SECRET_ACCESS_KEY',
    isLocal: false,
    capabilities: { ...S3_STANDARD_CAPS },
    docsUrl: 'https://developers.cloudflare.com/r2/',
    description: 'Zero-egress S3-compatible object storage on Cloudflare global edge network.',
    maturity: 'stable',
    featured: true,
    aliases: ['cloudflare_r2', 'r2'],
    configFields: S3_CONFIG_FIELDS
  },
  {
    id: 'backblaze-b2',
    name: 'Backblaze B2 (S3)',
    protocol: 's3',
    category: 'object_s3',
    vendor: 'Backblaze',
    icon: 'i-simple-icons-backblaze',
    endpointPlaceholder: 'https://s3.us-west-004.backblazeb2.com',
    pathStyle: true,
    defaultRegion: 'us-west-004',
    defaultPrefix: 'uploads/',
    supportsCopy: true,
    requiresEndpoint: true,
    requiresBucket: true,
    requiresCredentials: true,
    credentialPlaceholder: 'env:B2_APPLICATION_KEY',
    envHint: 'B2_APPLICATION_KEY',
    isLocal: false,
    capabilities: { ...S3_STANDARD_CAPS },
    docsUrl: 'https://www.backblaze.com/docs/cloud-storage-s3-compatible-api',
    description: 'Cost-effective S3-compatible cloud storage for media archives and large renders.',
    maturity: 'stable',
    featured: true,
    aliases: ['backblaze_b2', 'b2'],
    configFields: S3_CONFIG_FIELDS
  },
  {
    id: 'minio',
    name: 'MinIO',
    protocol: 's3',
    category: 'object_s3',
    vendor: 'MinIO',
    icon: 'i-simple-icons-minio',
    endpointPlaceholder: 'http://127.0.0.1:9000',
    pathStyle: true,
    defaultRegion: 'us-east-1',
    defaultPrefix: 'uploads/',
    supportsCopy: true,
    requiresEndpoint: true,
    requiresBucket: true,
    requiresCredentials: true,
    credentialPlaceholder: 'env:MINIO_ROOT_PASSWORD',
    envHint: 'MINIO_SECRET_KEY',
    isLocal: true,
    allowPrivateEndpointRecommended: true,
    capabilities: { ...S3_STANDARD_CAPS },
    docsUrl: 'https://min.io/docs/',
    description: 'Self-hosted high-performance S3-compatible object server (enable allowPrivateEndpoint for local/LAN).',
    maturity: 'stable',
    featured: true,
    aliases: ['minio-s3'],
    configFields: S3_CONFIG_FIELDS
  },
  {
    id: 'wasabi',
    name: 'Wasabi',
    protocol: 's3',
    category: 'object_s3',
    vendor: 'Wasabi',
    icon: 'i-lucide-database',
    endpointPlaceholder: 'https://s3.us-east-1.wasabisys.com',
    pathStyle: false,
    defaultRegion: 'us-east-1',
    defaultPrefix: 'uploads/',
    supportsCopy: true,
    requiresEndpoint: true,
    requiresBucket: true,
    requiresCredentials: true,
    credentialPlaceholder: 'env:WASABI_SECRET_ACCESS_KEY',
    envHint: 'WASABI_SECRET_ACCESS_KEY',
    isLocal: false,
    capabilities: { ...S3_STANDARD_CAPS },
    docsUrl: 'https://docs.wasabi.com/',
    description: 'Predictable hot cloud S3 storage without egress or API request surcharges.',
    maturity: 'stable',
    aliases: ['wasabi_s3'],
    configFields: S3_CONFIG_FIELDS
  },
  {
    id: 'filebase',
    name: 'Filebase',
    protocol: 's3',
    category: 'object_s3',
    vendor: 'Filebase',
    icon: 'i-lucide-hard-drive',
    defaultEndpoint: 'https://s3.filebase.com',
    endpointPlaceholder: 'https://s3.filebase.com',
    pathStyle: true,
    defaultRegion: 'us-east-1',
    defaultPrefix: 'uploads/',
    supportsCopy: true,
    requiresEndpoint: true,
    requiresBucket: true,
    requiresCredentials: true,
    credentialPlaceholder: 'env:FILEBASE_SECRET_ACCESS_KEY',
    envHint: 'FILEBASE_SECRET_ACCESS_KEY',
    isLocal: false,
    capabilities: { ...S3_STANDARD_CAPS },
    docsUrl: 'https://docs.filebase.com/',
    description: 'S3-compatible geo-redundant and IPFS pinning object storage gateway.',
    maturity: 'stable',
    configFields: S3_CONFIG_FIELDS
  },
  {
    id: 'storj',
    name: 'Storj DCS (S3 Gateway)',
    protocol: 's3',
    category: 'object_s3',
    vendor: 'Storj',
    icon: 'i-lucide-shield',
    defaultEndpoint: 'https://gateway.storjshare.io',
    endpointPlaceholder: 'https://gateway.storjshare.io',
    pathStyle: true,
    defaultRegion: 'global',
    defaultPrefix: 'uploads/',
    supportsCopy: false,
    requiresEndpoint: true,
    requiresBucket: true,
    requiresCredentials: true,
    credentialPlaceholder: 'env:STORJ_SECRET_ACCESS_KEY',
    envHint: 'STORJ_SECRET_ACCESS_KEY',
    isLocal: false,
    capabilities: { ...S3_STANDARD_CAPS, copy: false },
    docsUrl: 'https://docs.storj.io/dcs/api-reference/s3-compatible-gateway',
    description: 'Decentralized encrypted S3 gateway; server-side object copy is disabled by gateway contract.',
    maturity: 'stable',
    aliases: ['storj_dcs'],
    configFields: S3_CONFIG_FIELDS
  },
  {
    id: 'digitalocean-spaces',
    name: 'DigitalOcean Spaces',
    protocol: 's3',
    category: 'object_s3',
    vendor: 'DigitalOcean',
    icon: 'i-simple-icons-digitalocean',
    endpointPlaceholder: 'https://nyc3.digitaloceanspaces.com',
    pathStyle: false,
    defaultRegion: 'nyc3',
    defaultPrefix: 'uploads/',
    supportsCopy: true,
    requiresEndpoint: true,
    requiresBucket: true,
    requiresCredentials: true,
    credentialPlaceholder: 'env:DO_SPACES_SECRET_KEY',
    envHint: 'DO_SPACES_SECRET_KEY',
    isLocal: false,
    capabilities: { ...S3_STANDARD_CAPS },
    docsUrl: 'https://docs.digitalocean.com/products/spaces/',
    description: 'DigitalOcean Spaces S3-compatible object storage with built-in CDN.',
    maturity: 'stable',
    aliases: ['digitalocean_spaces', 'do-spaces', 'do_spaces'],
    configFields: S3_CONFIG_FIELDS
  },
  {
    id: 'vultr-object-storage',
    name: 'Vultr Object Storage',
    protocol: 's3',
    category: 'object_s3',
    vendor: 'Vultr',
    icon: 'i-lucide-server',
    endpointPlaceholder: 'https://ewr1.vultrobjects.com',
    pathStyle: false,
    defaultRegion: 'ewr1',
    defaultPrefix: 'uploads/',
    supportsCopy: true,
    requiresEndpoint: true,
    requiresBucket: true,
    requiresCredentials: true,
    credentialPlaceholder: 'env:VULTR_SECRET_KEY',
    envHint: 'VULTR_SECRET_KEY',
    isLocal: false,
    capabilities: { ...S3_STANDARD_CAPS },
    docsUrl: 'https://docs.vultr.com/vultr-object-storage',
    description: 'Vultr regional S3-compatible object storage clusters.',
    maturity: 'stable',
    aliases: ['vultr_object_storage'],
    configFields: S3_CONFIG_FIELDS
  },
  {
    id: 'hetzner-object-storage',
    name: 'Hetzner Object Storage',
    protocol: 's3',
    category: 'object_s3',
    vendor: 'Hetzner',
    icon: 'i-lucide-server',
    endpointPlaceholder: 'https://fsn1.your-objectstorage.com',
    pathStyle: false,
    defaultRegion: 'fsn1',
    defaultPrefix: 'uploads/',
    supportsCopy: true,
    requiresEndpoint: true,
    requiresBucket: true,
    requiresCredentials: true,
    credentialPlaceholder: 'env:HETZNER_SECRET_KEY',
    envHint: 'HETZNER_SECRET_KEY',
    isLocal: false,
    capabilities: { ...S3_STANDARD_CAPS },
    docsUrl: 'https://docs.hetzner.com/storage/object-storage/',
    description: 'European EU-central S3-compatible object storage from Hetzner Cloud.',
    maturity: 'stable',
    aliases: ['hetzner_object_storage'],
    configFields: S3_CONFIG_FIELDS
  },
  {
    id: 'linode-object-storage',
    name: 'Akamai / Linode Object Storage',
    protocol: 's3',
    category: 'object_s3',
    vendor: 'Akamai / Linode',
    icon: 'i-lucide-cloud',
    endpointPlaceholder: 'https://us-east-1.linodeobjects.com',
    pathStyle: false,
    defaultRegion: 'us-east-1',
    defaultPrefix: 'uploads/',
    supportsCopy: true,
    requiresEndpoint: true,
    requiresBucket: true,
    requiresCredentials: true,
    credentialPlaceholder: 'env:LINODE_SECRET_KEY',
    envHint: 'LINODE_SECRET_KEY',
    isLocal: false,
    capabilities: { ...S3_STANDARD_CAPS },
    docsUrl: 'https://techdocs.akamai.com/cloud-computing/docs/object-storage',
    description: 'Akamai / Linode global S3-compatible object storage buckets.',
    maturity: 'stable',
    aliases: ['linode_object_storage', 'akamai-object-storage'],
    configFields: S3_CONFIG_FIELDS
  },
  {
    id: 'tigris',
    name: 'Tigris Object Storage',
    protocol: 's3',
    category: 'object_s3',
    vendor: 'Tigris Data',
    icon: 'i-lucide-globe',
    defaultEndpoint: 'https://t3.storage.dev',
    endpointPlaceholder: 'https://t3.storage.dev',
    pathStyle: false,
    defaultRegion: 'auto',
    defaultPrefix: 'uploads/',
    supportsCopy: true,
    requiresEndpoint: true,
    requiresBucket: true,
    requiresCredentials: true,
    credentialPlaceholder: 'env:AWS_SECRET_ACCESS_KEY',
    envHint: 'AWS_SECRET_ACCESS_KEY',
    isLocal: false,
    capabilities: { ...S3_STANDARD_CAPS },
    docsUrl: 'https://www.tigrisdata.com/docs/',
    description: 'Globally distributed multi-region S3-compatible object storage.',
    maturity: 'stable',
    aliases: ['tigris-data', 'fly-tigris'],
    configFields: S3_CONFIG_FIELDS
  },
  {
    id: 's3-compatible',
    name: 'Generic S3-Compatible',
    protocol: 's3',
    category: 'object_s3',
    vendor: 'Custom S3',
    icon: 'i-lucide-plug',
    endpointPlaceholder: 'https://s3.example.com',
    pathStyle: true,
    defaultRegion: 'us-east-1',
    defaultPrefix: 'uploads/',
    supportsCopy: true,
    requiresEndpoint: true,
    requiresBucket: true,
    requiresCredentials: true,
    credentialPlaceholder: 'env:S3_SECRET_ACCESS_KEY',
    envHint: 'S3_SECRET_ACCESS_KEY',
    isLocal: false,
    allowPrivateEndpointRecommended: true,
    capabilities: { ...S3_STANDARD_CAPS },
    docsUrl: 'https://docs.aws.amazon.com/AmazonS3/latest/API/Welcome.html',
    description: 'Connect any S3-compatible cloud or self-hosted object storage server using SigV4.',
    maturity: 'stable',
    aliases: ['s3_compatible', 's3_custom', 'custom-s3'],
    configFields: S3_CONFIG_FIELDS
  },
  {
    id: 'supabase-storage',
    name: 'Supabase Storage',
    protocol: 'supabase',
    category: 'managed_cloud',
    vendor: 'Supabase',
    icon: 'i-simple-icons-supabase',
    endpointPlaceholder: 'https://<project_ref>.supabase.co',
    defaultPrefix: 'uploads/',
    supportsCopy: true,
    requiresEndpoint: true,
    requiresBucket: true,
    requiresCredentials: true,
    credentialPlaceholder: 'env:SUPABASE_SERVICE_ROLE_KEY',
    envHint: 'SUPABASE_SERVICE_ROLE_KEY',
    isLocal: false,
    capabilities: {
      upload: true,
      download: true,
      delete: true,
      list: true,
      stat: false,
      signedUrl: true,
      directUpload: true,
      multipartUpload: false,
      streaming: false,
      copy: true,
      move: true,
      metadata: false,
      versioning: false,
      resumableUpload: false,
      checksums: false,
      provenance: 'adapter-known'
    },
    docsUrl: 'https://supabase.com/docs/guides/storage',
    description: 'Supabase RLS-backed bucket storage (`@tuanmjnh/tm-storage/supabase`; also supports S3 protocol via `./s3`).',
    maturity: 'stable',
    featured: true,
    aliases: ['supabase_storage']
  },
  {
    id: 'uploadthing',
    name: 'UploadThing',
    protocol: 'uploadthing',
    category: 'managed_cloud',
    vendor: 'Ping Labs',
    icon: 'i-lucide-upload-cloud',
    endpointPlaceholder: 'https://<app_id>.ufs.sh',
    defaultPrefix: 'uploads/',
    supportsCopy: false,
    requiresEndpoint: false,
    requiresBucket: false,
    requiresCredentials: true,
    credentialPlaceholder: 'env:UPLOADTHING_TOKEN',
    envHint: 'UPLOADTHING_TOKEN',
    isLocal: false,
    capabilities: {
      upload: true,
      download: true,
      delete: true,
      list: true,
      stat: false,
      signedUrl: false,
      directUpload: true,
      multipartUpload: false,
      streaming: false,
      copy: false,
      move: false,
      metadata: false,
      versioning: false,
      resumableUpload: false,
      checksums: false,
      provenance: 'adapter-known'
    },
    docsUrl: 'https://docs.uploadthing.com/',
    description: 'Token-authenticated file storage & CDN via `UPLOADTHING_TOKEN` (`@tuanmjnh/tm-storage/uploadthing`).',
    maturity: 'stable',
    featured: true,
    aliases: ['upload_thing'],
    configFields: [
      {
        key: 'token',
        label: 'UploadThing Token',
        type: 'secret',
        required: true,
        secret: true,
        envHint: 'UPLOADTHING_TOKEN',
        placeholder: 'eyJhcGlLZXkiOi...'
      }
    ]
  },
  {
    id: 'cloudinary',
    name: 'Cloudinary Media CDN',
    protocol: 'cloudinary',
    category: 'media_cdn',
    vendor: 'Cloudinary',
    icon: 'i-simple-icons-cloudinary',
    endpointPlaceholder: 'https://api.cloudinary.com/v1_1/<cloud_name>',
    defaultRegion: 'auto',
    defaultPrefix: 'uploads/',
    supportsCopy: false,
    requiresEndpoint: true,
    requiresBucket: false,
    requiresCredentials: true,
    credentialPlaceholder: 'env:CLOUDINARY_API_SECRET',
    envHint: 'CLOUDINARY_API_SECRET',
    isLocal: false,
    capabilities: {
      upload: true,
      download: true,
      delete: true,
      list: true,
      stat: true,
      signedUrl: true,
      directUpload: true,
      multipartUpload: false,
      streaming: false,
      copy: false,
      move: false,
      metadata: true,
      versioning: false,
      resumableUpload: false,
      checksums: false,
      provenance: 'adapter-known'
    },
    docsUrl: 'https://cloudinary.com/documentation',
    description: 'Media asset management, CDN transforms, and signed upload presets.',
    maturity: 'beta',
    aliases: ['cloudinary-media', 'cloudinary_media']
  },
  {
    id: 'bunny-storage',
    name: 'Bunny Edge Storage',
    protocol: 'bunny',
    category: 'media_cdn',
    vendor: 'bunny.net',
    icon: 'i-lucide-zap',
    endpointPlaceholder: 'https://storage.bunnycdn.com/<storage_zone>',
    defaultRegion: 'de',
    defaultPrefix: 'uploads/',
    supportsCopy: false,
    requiresEndpoint: true,
    requiresBucket: true,
    requiresCredentials: true,
    credentialPlaceholder: 'env:BUNNY_STORAGE_ACCESS_KEY',
    envHint: 'BUNNY_STORAGE_ACCESS_KEY',
    isLocal: false,
    capabilities: {
      upload: true,
      download: true,
      delete: true,
      list: true,
      stat: false,
      signedUrl: true,
      directUpload: false,
      multipartUpload: false,
      streaming: false,
      copy: false,
      move: false,
      metadata: false,
      versioning: false,
      resumableUpload: false,
      checksums: false,
      provenance: 'adapter-known'
    },
    docsUrl: 'https://docs.bunny.net/docs/storage-api',
    description: 'Edge-replicated media storage and low-cost global CDN delivery.',
    maturity: 'planned',
    aliases: ['bunny_storage', 'bunnycdn']
  },
  {
    id: 'vercel-blob',
    name: 'Vercel Blob',
    protocol: 'vercel',
    category: 'managed_cloud',
    vendor: 'Vercel',
    icon: 'i-simple-icons-vercel',
    defaultPrefix: 'uploads/',
    supportsCopy: true,
    requiresEndpoint: false,
    requiresBucket: false,
    requiresCredentials: true,
    credentialPlaceholder: 'env:BLOB_READ_WRITE_TOKEN',
    envHint: 'BLOB_READ_WRITE_TOKEN',
    isLocal: false,
    capabilities: {
      upload: true,
      download: true,
      delete: true,
      list: true,
      stat: true,
      signedUrl: false,
      directUpload: true,
      multipartUpload: true,
      streaming: false,
      copy: true,
      move: false,
      metadata: true,
      versioning: false,
      resumableUpload: false,
      checksums: false,
      provenance: 'adapter-known'
    },
    docsUrl: 'https://vercel.com/docs/storage/vercel-blob',
    description: 'Edge-first blob storage token-authenticated with `BLOB_READ_WRITE_TOKEN`.',
    maturity: 'planned',
    aliases: ['vercel_blob']
  },
  {
    id: 'gcs',
    name: 'Google Cloud Storage',
    protocol: 'gcs',
    category: 'managed_cloud',
    vendor: 'Google Cloud',
    icon: 'i-simple-icons-googlecloud',
    defaultEndpoint: 'https://storage.googleapis.com',
    endpointPlaceholder: 'https://storage.googleapis.com',
    defaultRegion: 'us-central1',
    defaultPrefix: 'uploads/',
    supportsCopy: true,
    requiresEndpoint: false,
    requiresBucket: true,
    requiresCredentials: true,
    credentialPlaceholder: 'env:GOOGLE_APPLICATION_CREDENTIALS',
    envHint: 'GOOGLE_APPLICATION_CREDENTIALS',
    isLocal: false,
    capabilities: {
      upload: true,
      download: true,
      delete: true,
      list: true,
      stat: true,
      signedUrl: true,
      directUpload: true,
      multipartUpload: true,
      streaming: true,
      copy: true,
      move: true,
      metadata: true,
      versioning: true,
      resumableUpload: true,
      checksums: true,
      provenance: 'adapter-known'
    },
    docsUrl: 'https://cloud.google.com/storage/docs',
    description: 'Native GCS adapter (planned); HMAC keys also work immediately with the `s3-compatible` preset.',
    maturity: 'planned',
    aliases: ['google-cloud-storage', 'gcs_s3']
  },
  {
    id: 'azure-blob',
    name: 'Azure Blob Storage',
    protocol: 'azure',
    category: 'managed_cloud',
    vendor: 'Microsoft Azure',
    icon: 'i-simple-icons-microsoftazure',
    endpointPlaceholder: 'https://<account>.blob.core.windows.net',
    defaultPrefix: 'uploads/',
    supportsCopy: true,
    requiresEndpoint: true,
    requiresBucket: true,
    requiresCredentials: true,
    credentialPlaceholder: 'env:AZURE_STORAGE_CONNECTION_STRING',
    envHint: 'AZURE_STORAGE_CONNECTION_STRING',
    isLocal: false,
    capabilities: {
      upload: true,
      download: true,
      delete: true,
      list: true,
      stat: true,
      signedUrl: true,
      directUpload: true,
      multipartUpload: true,
      streaming: true,
      copy: true,
      move: false,
      metadata: true,
      versioning: true,
      resumableUpload: true,
      checksums: true,
      provenance: 'adapter-known'
    },
    docsUrl: 'https://learn.microsoft.com/azure/storage/blobs/',
    description: 'Microsoft Azure Blob Storage native driver (planned post-MVP).',
    maturity: 'planned',
    aliases: ['azure_blob']
  },
  {
    id: 'firebase-storage',
    name: 'Firebase Storage',
    protocol: 'firebase',
    category: 'managed_cloud',
    vendor: 'Google Firebase',
    icon: 'i-simple-icons-firebase',
    endpointPlaceholder: 'gs://<project>.appspot.com',
    defaultPrefix: 'uploads/',
    supportsCopy: false,
    requiresEndpoint: false,
    requiresBucket: true,
    requiresCredentials: true,
    credentialPlaceholder: 'env:FIREBASE_STORAGE_BUCKET',
    envHint: 'GOOGLE_APPLICATION_CREDENTIALS',
    isLocal: false,
    capabilities: {
      upload: true,
      download: true,
      delete: true,
      list: true,
      stat: true,
      signedUrl: true,
      directUpload: true,
      multipartUpload: false,
      streaming: false,
      copy: false,
      move: false,
      metadata: true,
      versioning: false,
      resumableUpload: true,
      checksums: false,
      provenance: 'adapter-known'
    },
    docsUrl: 'https://firebase.google.com/docs/storage',
    description: 'Firebase Cloud Storage native client/admin driver (planned post-MVP).',
    maturity: 'planned',
    aliases: ['firebase_storage']
  },
  {
    id: 'local-fs',
    name: 'Local Filesystem (Server-only)',
    protocol: 'local',
    category: 'local',
    vendor: 'Local Runtime',
    icon: 'i-lucide-folder',
    defaultPrefix: 'uploads/',
    supportsCopy: true,
    requiresEndpoint: false,
    requiresBucket: false,
    requiresCredentials: false,
    envHint: null,
    isLocal: true,
    allowPrivateEndpointRecommended: true,
    capabilities: {
      upload: true,
      download: true,
      delete: true,
      list: true,
      stat: true,
      signedUrl: false,
      directUpload: false,
      multipartUpload: false,
      streaming: false,
      copy: true,
      move: true,
      metadata: false,
      versioning: false,
      resumableUpload: false,
      checksums: false,
      provenance: 'adapter-known'
    },
    docsUrl: 'https://nodejs.org/api/fs.html',
    description: 'Server-side disk adapter (`@tuanmjnh/tm-storage/local`) confined strictly inside `rootDir`.',
    maturity: 'stable',
    featured: true,
    aliases: ['local_fs', 'local_project_files', 'local-project-files'],
    configFields: [
      {
        key: 'rootDir',
        label: 'Root Directory',
        type: 'text',
        required: true,
        placeholder: './data/storage-objects'
      },
      {
        key: 'prefix',
        label: 'Subdirectory Prefix',
        type: 'text',
        required: false,
        placeholder: 'uploads/'
      }
    ]
  },
  {
    id: 'browser-opfs',
    name: 'Browser OPFS / Local Folder',
    protocol: 'opfs',
    category: 'local',
    vendor: 'Browser Storage',
    icon: 'i-lucide-hard-drive',
    defaultPrefix: 'media/',
    supportsCopy: true,
    requiresEndpoint: false,
    requiresBucket: false,
    requiresCredentials: false,
    envHint: null,
    isLocal: true,
    capabilities: {
      upload: true,
      download: true,
      delete: true,
      list: true,
      stat: true,
      signedUrl: false,
      directUpload: false,
      multipartUpload: false,
      streaming: true,
      copy: true,
      move: true,
      metadata: false,
      versioning: false,
      resumableUpload: false,
      checksums: false,
      provenance: 'adapter-known'
    },
    docsUrl: 'https://developer.mozilla.org/en-US/docs/Web/API/File_System_API/Origin_private_file_system',
    description: 'Browser Origin Private File System / File System Access API local folder storage (planned adapter).',
    maturity: 'planned',
    aliases: ['opfs', 'local_directory_handle', 'local-directory-handle', 'browser-local']
  },
  {
    id: 'tm-hub-gateway',
    name: 'TM Hub Storage Gateway',
    protocol: 'hub',
    category: 'hub',
    vendor: 'TM Platform',
    icon: 'i-lucide-cloud-cog',
    endpointPlaceholder: 'http://localhost:4000',
    defaultPrefix: 'uploads/',
    supportsCopy: true,
    requiresEndpoint: false,
    requiresBucket: false,
    requiresCredentials: true,
    credentialPlaceholder: 'env:TM_HUB_APP_SECRET',
    envHint: 'TM_HUB_APP_SECRET',
    isLocal: false,
    capabilities: {
      upload: true,
      download: true,
      delete: true,
      list: true,
      stat: true,
      signedUrl: true,
      directUpload: true,
      multipartUpload: false,
      streaming: false,
      copy: true,
      move: false,
      metadata: true,
      versioning: false,
      resumableUpload: false,
      checksums: false,
      provenance: 'provider-reported'
    },
    docsUrl: 'https://github.com/tuanmjnh/tm-platform',
    description: 'Delegated Storage Gateway via `@tuanmjnh/tm-storage/hub` — Hub manages credentials and issues short-lived grants.',
    maturity: 'stable',
    aliases: ['tm_hub', 'tm-hub', 'hub-storage']
  }
] as const

const BY_ID = new Map(STORAGE_PROVIDER_PRESETS.map(p => [p.id, p]))
const BY_ALIAS = new Map<string, string>()
for (const preset of STORAGE_PROVIDER_PRESETS) {
  BY_ALIAS.set(preset.id, preset.id)
  for (const alias of preset.aliases ?? []) {
    const norm = alias.trim().toLowerCase()
    if (norm && !BY_ID.has(norm) && !BY_ALIAS.has(norm)) {
      BY_ALIAS.set(norm, preset.id)
    }
  }
}

export function resolveStoragePresetKey(raw: unknown): string | null {
  const value = typeof raw === 'string' ? raw.trim().toLowerCase() : ''
  if (!value) return null
  if (BY_ID.has(value)) return value
  return BY_ALIAS.get(value) ?? null
}

export function findStoragePreset(idOrAlias: string): StorageProviderPreset | undefined {
  const key = resolveStoragePresetKey(idOrAlias)
  return key ? BY_ID.get(key) : undefined
}

export function storageProviderDisplayName(idOrAlias: unknown): string {
  if (typeof idOrAlias !== 'string') return 'Custom Storage'
  const preset = findStoragePreset(idOrAlias)
  if (preset) return preset.name
  const trimmed = idOrAlias.trim()
  return trimmed || 'Custom Storage'
}

export function storageProviderIconFor(
  idOrAlias: unknown,
  protocol?: StorageProviderProtocol
): string {
  if (typeof idOrAlias === 'string') {
    const preset = findStoragePreset(idOrAlias)
    if (preset) return preset.icon
  }
  switch (protocol) {
    case 's3':
      return 'i-lucide-database'
    case 'supabase':
      return 'i-simple-icons-supabase'
    case 'local':
    case 'opfs':
      return 'i-lucide-folder'
    case 'cloudinary':
      return 'i-simple-icons-cloudinary'
    case 'hub':
      return 'i-lucide-cloud-cog'
    default:
      return 'i-lucide-hard-drive'
  }
}

export function storagePresetCapabilities(idOrAlias: unknown): StorageCapabilities {
  const preset = typeof idOrAlias === 'string' ? findStoragePreset(idOrAlias) : undefined
  const base = preset?.capabilities ?? {}
  return {
    upload: base.upload ?? false,
    download: base.download ?? false,
    delete: base.delete ?? false,
    list: base.list ?? false,
    stat: base.stat ?? false,
    signedUrl: base.signedUrl ?? false,
    directUpload: base.directUpload ?? false,
    multipartUpload: base.multipartUpload ?? false,
    streaming: base.streaming ?? false,
    copy: base.copy ?? preset?.supportsCopy ?? false,
    move: base.move ?? false,
    metadata: base.metadata ?? false,
    versioning: base.versioning ?? false,
    resumableUpload: base.resumableUpload ?? false,
    checksums: base.checksums ?? false,
    provenance: base.provenance ?? 'adapter-known'
  }
}

export interface StoragePresetFilterOptions {
  category?: StorageProviderCategory
  protocol?: StorageProviderProtocol
  maturity?: StorageProviderPreset['maturity']
  onlyAvailable?: boolean
  isLocal?: boolean
  requiresCredentials?: boolean
  capability?: keyof Omit<StorageCapabilities, 'provenance'>
  featuredOnly?: boolean
  query?: string
}

export function filterStoragePresets(
  options: StoragePresetFilterOptions = {}
): StorageProviderPreset[] {
  const q = typeof options.query === 'string' ? options.query.trim().toLowerCase() : ''
  return STORAGE_PROVIDER_PRESETS.filter(preset => {
    if (options.category && preset.category !== options.category) return false
    if (options.protocol && preset.protocol !== options.protocol) return false
    if (options.maturity && preset.maturity !== options.maturity) return false
    if (options.onlyAvailable && preset.maturity === 'planned') return false
    if (options.isLocal !== undefined && Boolean(preset.isLocal) !== options.isLocal) return false
    if (
      options.requiresCredentials !== undefined &&
      preset.requiresCredentials !== options.requiresCredentials
    ) {
      return false
    }
    if (options.featuredOnly && !preset.featured) return false
    if (options.capability && !preset.capabilities[options.capability]) return false
    if (!q) return true
    return (
      preset.id.toLowerCase().includes(q) ||
      preset.name.toLowerCase().includes(q) ||
      preset.vendor.toLowerCase().includes(q) ||
      preset.protocol.toLowerCase().includes(q) ||
      preset.category.toLowerCase().includes(q) ||
      preset.description.toLowerCase().includes(q) ||
      (preset.aliases ?? []).some(alias => alias.toLowerCase().includes(q))
    )
  })
}
