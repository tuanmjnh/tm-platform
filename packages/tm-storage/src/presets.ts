export interface StorageProviderPreset {
  id: string
  name: string
  protocol: 's3' | 'supabase' | 'local' | 'uploadthing' | 'gcs' | 'azure' | 'firebase' | 'hub'
  defaultEndpoint?: string
  pathStyle?: boolean
  defaultRegion?: string
  supportsCopy?: boolean
  docsUrl: string
  maturity: 'stable' | 'beta' | 'planned'
  aliases?: readonly string[]
}

export const STORAGE_PROVIDER_PRESETS: readonly StorageProviderPreset[] = [
  { id: 'aws-s3', name: 'Amazon S3', protocol: 's3', pathStyle: false, defaultRegion: 'us-east-1', docsUrl: 'https://docs.aws.amazon.com/s3/', maturity: 'stable', aliases: ['aws_s3'] },
  { id: 'cloudflare-r2', name: 'Cloudflare R2', protocol: 's3', pathStyle: true, defaultRegion: 'auto', docsUrl: 'https://developers.cloudflare.com/r2/', maturity: 'stable', aliases: ['cloudflare_r2'] },
  { id: 'minio', name: 'MinIO', protocol: 's3', pathStyle: true, defaultRegion: 'us-east-1', docsUrl: 'https://min.io/docs/', maturity: 'stable' },
  { id: 'wasabi', name: 'Wasabi', protocol: 's3', pathStyle: false, defaultRegion: 'us-east-1', docsUrl: 'https://docs.wasabi.com/', maturity: 'stable' },
  { id: 'backblaze-b2', name: 'Backblaze B2 (S3)', protocol: 's3', pathStyle: true, defaultRegion: 'us-west-004', docsUrl: 'https://www.backblaze.com/docs/cloud-storage-s3-compatible-api', maturity: 'stable', aliases: ['backblaze_b2'] },
  { id: 'filebase', name: 'Filebase', protocol: 's3', defaultEndpoint: 'https://s3.filebase.com', pathStyle: true, defaultRegion: 'us-east-1', docsUrl: 'https://docs.filebase.com/', maturity: 'stable' },
  { id: 'storj', name: 'Storj DCS (S3 Gateway)', protocol: 's3', defaultEndpoint: 'https://gateway.storjshare.io', pathStyle: true, defaultRegion: 'global', supportsCopy: false, docsUrl: 'https://docs.storj.io/dcs/api-reference/s3-compatible-gateway', maturity: 'stable' },
  { id: 'digitalocean-spaces', name: 'DigitalOcean Spaces', protocol: 's3', pathStyle: false, defaultRegion: 'nyc3', docsUrl: 'https://docs.digitalocean.com/products/spaces/', maturity: 'stable' },
  { id: 'vultr-object-storage', name: 'Vultr Object Storage', protocol: 's3', pathStyle: false, docsUrl: 'https://docs.vultr.com/vultr-object-storage', maturity: 'stable' },
  { id: 'hetzner-object-storage', name: 'Hetzner Object Storage', protocol: 's3', pathStyle: false, docsUrl: 'https://docs.hetzner.com/storage/object-storage/', maturity: 'stable' },
  { id: 'linode-object-storage', name: 'Akamai / Linode Object Storage', protocol: 's3', pathStyle: false, docsUrl: 'https://techdocs.akamai.com/cloud-computing/docs/object-storage', maturity: 'stable' },
  { id: 's3-compatible', name: 'Generic S3-Compatible', protocol: 's3', pathStyle: true, defaultRegion: 'us-east-1', docsUrl: 'https://docs.aws.amazon.com/AmazonS3/latest/API/Welcome.html', maturity: 'stable', aliases: ['s3_compatible', 's3_custom'] },
  { id: 'supabase-storage', name: 'Supabase Storage', protocol: 'supabase', docsUrl: 'https://supabase.com/docs/guides/storage', maturity: 'stable', aliases: ['supabase_storage'] },
  { id: 'uploadthing', name: 'UploadThing', protocol: 'uploadthing', docsUrl: 'https://docs.uploadthing.com/', maturity: 'stable' },
  { id: 'local-fs', name: 'Local Filesystem (Server-only)', protocol: 'local', docsUrl: 'https://nodejs.org/api/fs.html', maturity: 'stable' },
  { id: 'gcs', name: 'Google Cloud Storage', protocol: 'gcs', docsUrl: 'https://cloud.google.com/storage/docs', maturity: 'planned' },
  { id: 'azure-blob', name: 'Azure Blob Storage', protocol: 'azure', docsUrl: 'https://learn.microsoft.com/azure/storage/blobs/', maturity: 'planned' },
  { id: 'firebase-storage', name: 'Firebase Storage', protocol: 'firebase', docsUrl: 'https://firebase.google.com/docs/storage', maturity: 'planned' }
] as const

/** Finds a storage preset by canonical ID or Hub-style snake_case alias. */
export function findStoragePreset(idOrAlias: string): StorageProviderPreset | undefined {
  const raw = String(idOrAlias || '').trim().toLowerCase()
  if (!raw) return undefined
  const kebab = raw.replace(/_/g, '-')
  return STORAGE_PROVIDER_PRESETS.find(
    p => p.id === raw || p.id === kebab || p.aliases?.includes(raw)
  )
}
