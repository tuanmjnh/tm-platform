import {
  StorageError,
  UnsupportedStorageCapabilityError,
  assertSafeEndpointUrl,
  assertSafeObjectKey,
  toUint8Array
} from "./chunk-ZHLZ6GEO.js";

// src/presets.ts
var S3_STANDARD_CAPS = {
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
  provenance: "adapter-known"
};
var S3_CONFIG_FIELDS = [
  {
    key: "endpoint",
    label: "S3 Endpoint URL",
    type: "url",
    required: true,
    placeholder: "https://s3.us-east-1.amazonaws.com"
  },
  {
    key: "bucket",
    label: "Bucket Name",
    type: "text",
    required: true,
    placeholder: "my-app-assets"
  },
  {
    key: "region",
    label: "Region",
    type: "text",
    required: false,
    placeholder: "us-east-1"
  },
  {
    key: "prefix",
    label: "Key Prefix",
    type: "text",
    required: false,
    placeholder: "uploads/"
  },
  {
    key: "accessKeyId",
    label: "Access Key ID",
    type: "text",
    required: true,
    placeholder: "AKIA..."
  },
  {
    key: "secretAccessKey",
    label: "Secret Access Key",
    type: "secret",
    required: true,
    secret: true,
    envHint: "S3_SECRET_ACCESS_KEY"
  }
];
var STORAGE_PROVIDER_PRESETS = [
  {
    id: "aws-s3",
    name: "Amazon S3",
    protocol: "s3",
    category: "object_s3",
    vendor: "AWS",
    icon: "i-simple-icons-amazonaws",
    endpointPlaceholder: "https://s3.us-east-1.amazonaws.com",
    pathStyle: false,
    defaultRegion: "us-east-1",
    defaultPrefix: "uploads/",
    supportsCopy: true,
    requiresEndpoint: true,
    requiresBucket: true,
    requiresCredentials: true,
    credentialPlaceholder: "env:AWS_SECRET_ACCESS_KEY",
    envHint: "AWS_SECRET_ACCESS_KEY",
    isLocal: false,
    capabilities: { ...S3_STANDARD_CAPS },
    docsUrl: "https://docs.aws.amazon.com/s3/",
    description: "Standard AWS S3 object storage supporting multipart uploads, SigV4 signed grants, and object copy.",
    maturity: "stable",
    featured: true,
    aliases: ["aws_s3", "s3"],
    configFields: S3_CONFIG_FIELDS
  },
  {
    id: "cloudflare-r2",
    name: "Cloudflare R2",
    protocol: "s3",
    category: "object_s3",
    vendor: "Cloudflare",
    icon: "i-simple-icons-cloudflare",
    endpointPlaceholder: "https://<account_id>.r2.cloudflarestorage.com",
    pathStyle: true,
    defaultRegion: "auto",
    defaultPrefix: "uploads/",
    supportsCopy: true,
    requiresEndpoint: true,
    requiresBucket: true,
    requiresCredentials: true,
    credentialPlaceholder: "env:R2_SECRET_ACCESS_KEY",
    envHint: "R2_SECRET_ACCESS_KEY",
    isLocal: false,
    capabilities: { ...S3_STANDARD_CAPS },
    docsUrl: "https://developers.cloudflare.com/r2/",
    description: "Zero-egress S3-compatible object storage on Cloudflare global edge network.",
    maturity: "stable",
    featured: true,
    aliases: ["cloudflare_r2", "r2"],
    configFields: S3_CONFIG_FIELDS
  },
  {
    id: "backblaze-b2",
    name: "Backblaze B2 (S3)",
    protocol: "s3",
    category: "object_s3",
    vendor: "Backblaze",
    icon: "i-simple-icons-backblaze",
    endpointPlaceholder: "https://s3.us-west-004.backblazeb2.com",
    pathStyle: true,
    defaultRegion: "us-west-004",
    defaultPrefix: "uploads/",
    supportsCopy: true,
    requiresEndpoint: true,
    requiresBucket: true,
    requiresCredentials: true,
    credentialPlaceholder: "env:B2_APPLICATION_KEY",
    envHint: "B2_APPLICATION_KEY",
    isLocal: false,
    capabilities: { ...S3_STANDARD_CAPS },
    docsUrl: "https://www.backblaze.com/docs/cloud-storage-s3-compatible-api",
    description: "Cost-effective S3-compatible cloud storage for media archives and large renders.",
    maturity: "stable",
    featured: true,
    aliases: ["backblaze_b2", "b2"],
    configFields: S3_CONFIG_FIELDS
  },
  {
    id: "minio",
    name: "MinIO",
    protocol: "s3",
    category: "object_s3",
    vendor: "MinIO",
    icon: "i-simple-icons-minio",
    endpointPlaceholder: "http://127.0.0.1:9000",
    pathStyle: true,
    defaultRegion: "us-east-1",
    defaultPrefix: "uploads/",
    supportsCopy: true,
    requiresEndpoint: true,
    requiresBucket: true,
    requiresCredentials: true,
    credentialPlaceholder: "env:MINIO_ROOT_PASSWORD",
    envHint: "MINIO_SECRET_KEY",
    isLocal: true,
    allowPrivateEndpointRecommended: true,
    capabilities: { ...S3_STANDARD_CAPS },
    docsUrl: "https://min.io/docs/",
    description: "Self-hosted high-performance S3-compatible object server (enable allowPrivateEndpoint for local/LAN).",
    maturity: "stable",
    featured: true,
    aliases: ["minio-s3"],
    configFields: S3_CONFIG_FIELDS
  },
  {
    id: "wasabi",
    name: "Wasabi",
    protocol: "s3",
    category: "object_s3",
    vendor: "Wasabi",
    icon: "i-lucide-database",
    endpointPlaceholder: "https://s3.us-east-1.wasabisys.com",
    pathStyle: false,
    defaultRegion: "us-east-1",
    defaultPrefix: "uploads/",
    supportsCopy: true,
    requiresEndpoint: true,
    requiresBucket: true,
    requiresCredentials: true,
    credentialPlaceholder: "env:WASABI_SECRET_ACCESS_KEY",
    envHint: "WASABI_SECRET_ACCESS_KEY",
    isLocal: false,
    capabilities: { ...S3_STANDARD_CAPS },
    docsUrl: "https://docs.wasabi.com/",
    description: "Predictable hot cloud S3 storage without egress or API request surcharges.",
    maturity: "stable",
    aliases: ["wasabi_s3"],
    configFields: S3_CONFIG_FIELDS
  },
  {
    id: "filebase",
    name: "Filebase",
    protocol: "s3",
    category: "object_s3",
    vendor: "Filebase",
    icon: "i-lucide-hard-drive",
    defaultEndpoint: "https://s3.filebase.com",
    endpointPlaceholder: "https://s3.filebase.com",
    pathStyle: true,
    defaultRegion: "us-east-1",
    defaultPrefix: "uploads/",
    supportsCopy: true,
    requiresEndpoint: true,
    requiresBucket: true,
    requiresCredentials: true,
    credentialPlaceholder: "env:FILEBASE_SECRET_ACCESS_KEY",
    envHint: "FILEBASE_SECRET_ACCESS_KEY",
    isLocal: false,
    capabilities: { ...S3_STANDARD_CAPS },
    docsUrl: "https://docs.filebase.com/",
    description: "S3-compatible geo-redundant and IPFS pinning object storage gateway.",
    maturity: "stable",
    configFields: S3_CONFIG_FIELDS
  },
  {
    id: "storj",
    name: "Storj DCS (S3 Gateway)",
    protocol: "s3",
    category: "object_s3",
    vendor: "Storj",
    icon: "i-lucide-shield",
    defaultEndpoint: "https://gateway.storjshare.io",
    endpointPlaceholder: "https://gateway.storjshare.io",
    pathStyle: true,
    defaultRegion: "global",
    defaultPrefix: "uploads/",
    supportsCopy: false,
    requiresEndpoint: true,
    requiresBucket: true,
    requiresCredentials: true,
    credentialPlaceholder: "env:STORJ_SECRET_ACCESS_KEY",
    envHint: "STORJ_SECRET_ACCESS_KEY",
    isLocal: false,
    capabilities: { ...S3_STANDARD_CAPS, copy: false },
    docsUrl: "https://docs.storj.io/dcs/api-reference/s3-compatible-gateway",
    description: "Decentralized encrypted S3 gateway; server-side object copy is disabled by gateway contract.",
    maturity: "stable",
    aliases: ["storj_dcs"],
    configFields: S3_CONFIG_FIELDS
  },
  {
    id: "digitalocean-spaces",
    name: "DigitalOcean Spaces",
    protocol: "s3",
    category: "object_s3",
    vendor: "DigitalOcean",
    icon: "i-simple-icons-digitalocean",
    endpointPlaceholder: "https://nyc3.digitaloceanspaces.com",
    pathStyle: false,
    defaultRegion: "nyc3",
    defaultPrefix: "uploads/",
    supportsCopy: true,
    requiresEndpoint: true,
    requiresBucket: true,
    requiresCredentials: true,
    credentialPlaceholder: "env:DO_SPACES_SECRET_KEY",
    envHint: "DO_SPACES_SECRET_KEY",
    isLocal: false,
    capabilities: { ...S3_STANDARD_CAPS },
    docsUrl: "https://docs.digitalocean.com/products/spaces/",
    description: "DigitalOcean Spaces S3-compatible object storage with built-in CDN.",
    maturity: "stable",
    aliases: ["digitalocean_spaces", "do-spaces", "do_spaces"],
    configFields: S3_CONFIG_FIELDS
  },
  {
    id: "vultr-object-storage",
    name: "Vultr Object Storage",
    protocol: "s3",
    category: "object_s3",
    vendor: "Vultr",
    icon: "i-lucide-server",
    endpointPlaceholder: "https://ewr1.vultrobjects.com",
    pathStyle: false,
    defaultRegion: "ewr1",
    defaultPrefix: "uploads/",
    supportsCopy: true,
    requiresEndpoint: true,
    requiresBucket: true,
    requiresCredentials: true,
    credentialPlaceholder: "env:VULTR_SECRET_KEY",
    envHint: "VULTR_SECRET_KEY",
    isLocal: false,
    capabilities: { ...S3_STANDARD_CAPS },
    docsUrl: "https://docs.vultr.com/vultr-object-storage",
    description: "Vultr regional S3-compatible object storage clusters.",
    maturity: "stable",
    aliases: ["vultr_object_storage"],
    configFields: S3_CONFIG_FIELDS
  },
  {
    id: "hetzner-object-storage",
    name: "Hetzner Object Storage",
    protocol: "s3",
    category: "object_s3",
    vendor: "Hetzner",
    icon: "i-lucide-server",
    endpointPlaceholder: "https://fsn1.your-objectstorage.com",
    pathStyle: false,
    defaultRegion: "fsn1",
    defaultPrefix: "uploads/",
    supportsCopy: true,
    requiresEndpoint: true,
    requiresBucket: true,
    requiresCredentials: true,
    credentialPlaceholder: "env:HETZNER_SECRET_KEY",
    envHint: "HETZNER_SECRET_KEY",
    isLocal: false,
    capabilities: { ...S3_STANDARD_CAPS },
    docsUrl: "https://docs.hetzner.com/storage/object-storage/",
    description: "European EU-central S3-compatible object storage from Hetzner Cloud.",
    maturity: "stable",
    aliases: ["hetzner_object_storage"],
    configFields: S3_CONFIG_FIELDS
  },
  {
    id: "linode-object-storage",
    name: "Akamai / Linode Object Storage",
    protocol: "s3",
    category: "object_s3",
    vendor: "Akamai / Linode",
    icon: "i-lucide-cloud",
    endpointPlaceholder: "https://us-east-1.linodeobjects.com",
    pathStyle: false,
    defaultRegion: "us-east-1",
    defaultPrefix: "uploads/",
    supportsCopy: true,
    requiresEndpoint: true,
    requiresBucket: true,
    requiresCredentials: true,
    credentialPlaceholder: "env:LINODE_SECRET_KEY",
    envHint: "LINODE_SECRET_KEY",
    isLocal: false,
    capabilities: { ...S3_STANDARD_CAPS },
    docsUrl: "https://techdocs.akamai.com/cloud-computing/docs/object-storage",
    description: "Akamai / Linode global S3-compatible object storage buckets.",
    maturity: "stable",
    aliases: ["linode_object_storage", "akamai-object-storage"],
    configFields: S3_CONFIG_FIELDS
  },
  {
    id: "tigris",
    name: "Tigris Object Storage",
    protocol: "s3",
    category: "object_s3",
    vendor: "Tigris Data",
    icon: "i-lucide-globe",
    defaultEndpoint: "https://t3.storage.dev",
    endpointPlaceholder: "https://t3.storage.dev",
    pathStyle: false,
    defaultRegion: "auto",
    defaultPrefix: "uploads/",
    supportsCopy: true,
    requiresEndpoint: true,
    requiresBucket: true,
    requiresCredentials: true,
    credentialPlaceholder: "env:AWS_SECRET_ACCESS_KEY",
    envHint: "AWS_SECRET_ACCESS_KEY",
    isLocal: false,
    capabilities: { ...S3_STANDARD_CAPS },
    docsUrl: "https://www.tigrisdata.com/docs/",
    description: "Globally distributed multi-region S3-compatible object storage.",
    maturity: "stable",
    aliases: ["tigris-data", "fly-tigris"],
    configFields: S3_CONFIG_FIELDS
  },
  {
    id: "s3-compatible",
    name: "Generic S3-Compatible",
    protocol: "s3",
    category: "object_s3",
    vendor: "Custom S3",
    icon: "i-lucide-plug",
    endpointPlaceholder: "https://s3.example.com",
    pathStyle: true,
    defaultRegion: "us-east-1",
    defaultPrefix: "uploads/",
    supportsCopy: true,
    requiresEndpoint: true,
    requiresBucket: true,
    requiresCredentials: true,
    credentialPlaceholder: "env:S3_SECRET_ACCESS_KEY",
    envHint: "S3_SECRET_ACCESS_KEY",
    isLocal: false,
    allowPrivateEndpointRecommended: true,
    capabilities: { ...S3_STANDARD_CAPS },
    docsUrl: "https://docs.aws.amazon.com/AmazonS3/latest/API/Welcome.html",
    description: "Connect any S3-compatible cloud or self-hosted object storage server using SigV4.",
    maturity: "stable",
    aliases: ["s3_compatible", "s3_custom", "custom-s3"],
    configFields: S3_CONFIG_FIELDS
  },
  {
    id: "supabase-storage",
    name: "Supabase Storage",
    protocol: "supabase",
    category: "managed_cloud",
    vendor: "Supabase",
    icon: "i-simple-icons-supabase",
    endpointPlaceholder: "https://<project_ref>.supabase.co",
    defaultPrefix: "uploads/",
    supportsCopy: true,
    requiresEndpoint: true,
    requiresBucket: true,
    requiresCredentials: true,
    credentialPlaceholder: "env:SUPABASE_SERVICE_ROLE_KEY",
    envHint: "SUPABASE_SERVICE_ROLE_KEY",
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
      provenance: "adapter-known"
    },
    docsUrl: "https://supabase.com/docs/guides/storage",
    description: "Supabase RLS-backed bucket storage (`@tuanmjnh/tm-storage/supabase`; also supports S3 protocol via `./s3`).",
    maturity: "stable",
    featured: true,
    aliases: ["supabase_storage"]
  },
  {
    id: "uploadthing",
    name: "UploadThing",
    protocol: "uploadthing",
    category: "managed_cloud",
    vendor: "Ping Labs",
    icon: "i-lucide-upload-cloud",
    endpointPlaceholder: "https://<app_id>.ufs.sh",
    defaultPrefix: "uploads/",
    supportsCopy: false,
    requiresEndpoint: false,
    requiresBucket: false,
    requiresCredentials: true,
    credentialPlaceholder: "env:UPLOADTHING_TOKEN",
    envHint: "UPLOADTHING_TOKEN",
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
      provenance: "adapter-known"
    },
    docsUrl: "https://docs.uploadthing.com/",
    description: "Token-authenticated file storage & CDN via `UPLOADTHING_TOKEN` (`@tuanmjnh/tm-storage/uploadthing`).",
    maturity: "stable",
    featured: true,
    aliases: ["upload_thing"],
    configFields: [
      {
        key: "token",
        label: "UploadThing Token",
        type: "secret",
        required: true,
        secret: true,
        envHint: "UPLOADTHING_TOKEN",
        placeholder: "eyJhcGlLZXkiOi..."
      }
    ]
  },
  {
    id: "cloudinary",
    name: "Cloudinary Media CDN",
    protocol: "cloudinary",
    category: "media_cdn",
    vendor: "Cloudinary",
    icon: "i-simple-icons-cloudinary",
    endpointPlaceholder: "https://api.cloudinary.com/v1_1/<cloud_name>",
    defaultRegion: "auto",
    defaultPrefix: "uploads/",
    supportsCopy: false,
    requiresEndpoint: true,
    requiresBucket: false,
    requiresCredentials: true,
    credentialPlaceholder: "env:CLOUDINARY_API_SECRET",
    envHint: "CLOUDINARY_API_SECRET",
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
      provenance: "adapter-known"
    },
    docsUrl: "https://cloudinary.com/documentation",
    description: "Media asset management, CDN transforms, and signed upload presets.",
    maturity: "beta",
    aliases: ["cloudinary-media", "cloudinary_media"]
  },
  {
    id: "bunny-storage",
    name: "Bunny Edge Storage",
    protocol: "bunny",
    category: "media_cdn",
    vendor: "bunny.net",
    icon: "i-lucide-zap",
    endpointPlaceholder: "https://storage.bunnycdn.com/<storage_zone>",
    defaultRegion: "de",
    defaultPrefix: "uploads/",
    supportsCopy: false,
    requiresEndpoint: true,
    requiresBucket: true,
    requiresCredentials: true,
    credentialPlaceholder: "env:BUNNY_STORAGE_ACCESS_KEY",
    envHint: "BUNNY_STORAGE_ACCESS_KEY",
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
      provenance: "adapter-known"
    },
    docsUrl: "https://docs.bunny.net/docs/storage-api",
    description: "Edge-replicated media storage and low-cost global CDN delivery.",
    maturity: "planned",
    aliases: ["bunny_storage", "bunnycdn"]
  },
  {
    id: "vercel-blob",
    name: "Vercel Blob",
    protocol: "vercel",
    category: "managed_cloud",
    vendor: "Vercel",
    icon: "i-simple-icons-vercel",
    defaultPrefix: "uploads/",
    supportsCopy: true,
    requiresEndpoint: false,
    requiresBucket: false,
    requiresCredentials: true,
    credentialPlaceholder: "env:BLOB_READ_WRITE_TOKEN",
    envHint: "BLOB_READ_WRITE_TOKEN",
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
      provenance: "adapter-known"
    },
    docsUrl: "https://vercel.com/docs/storage/vercel-blob",
    description: "Edge-first blob storage token-authenticated with `BLOB_READ_WRITE_TOKEN`.",
    maturity: "planned",
    aliases: ["vercel_blob"]
  },
  {
    id: "gcs",
    name: "Google Cloud Storage",
    protocol: "gcs",
    category: "managed_cloud",
    vendor: "Google Cloud",
    icon: "i-simple-icons-googlecloud",
    defaultEndpoint: "https://storage.googleapis.com",
    endpointPlaceholder: "https://storage.googleapis.com",
    defaultRegion: "us-central1",
    defaultPrefix: "uploads/",
    supportsCopy: true,
    requiresEndpoint: false,
    requiresBucket: true,
    requiresCredentials: true,
    credentialPlaceholder: "env:GOOGLE_APPLICATION_CREDENTIALS",
    envHint: "GOOGLE_APPLICATION_CREDENTIALS",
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
      provenance: "adapter-known"
    },
    docsUrl: "https://cloud.google.com/storage/docs",
    description: "Native GCS adapter (planned); HMAC keys also work immediately with the `s3-compatible` preset.",
    maturity: "planned",
    aliases: ["google-cloud-storage", "gcs_s3"]
  },
  {
    id: "azure-blob",
    name: "Azure Blob Storage",
    protocol: "azure",
    category: "managed_cloud",
    vendor: "Microsoft Azure",
    icon: "i-simple-icons-microsoftazure",
    endpointPlaceholder: "https://<account>.blob.core.windows.net",
    defaultPrefix: "uploads/",
    supportsCopy: true,
    requiresEndpoint: true,
    requiresBucket: true,
    requiresCredentials: true,
    credentialPlaceholder: "env:AZURE_STORAGE_CONNECTION_STRING",
    envHint: "AZURE_STORAGE_CONNECTION_STRING",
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
      provenance: "adapter-known"
    },
    docsUrl: "https://learn.microsoft.com/azure/storage/blobs/",
    description: "Microsoft Azure Blob Storage native driver (planned post-MVP).",
    maturity: "planned",
    aliases: ["azure_blob"]
  },
  {
    id: "firebase-storage",
    name: "Firebase Storage",
    protocol: "firebase",
    category: "managed_cloud",
    vendor: "Google Firebase",
    icon: "i-simple-icons-firebase",
    endpointPlaceholder: "gs://<project>.appspot.com",
    defaultPrefix: "uploads/",
    supportsCopy: false,
    requiresEndpoint: false,
    requiresBucket: true,
    requiresCredentials: true,
    credentialPlaceholder: "env:FIREBASE_STORAGE_BUCKET",
    envHint: "GOOGLE_APPLICATION_CREDENTIALS",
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
      provenance: "adapter-known"
    },
    docsUrl: "https://firebase.google.com/docs/storage",
    description: "Firebase Cloud Storage native client/admin driver (planned post-MVP).",
    maturity: "planned",
    aliases: ["firebase_storage"]
  },
  {
    id: "local-fs",
    name: "Local Filesystem (Server-only)",
    protocol: "local",
    category: "local",
    vendor: "Local Runtime",
    icon: "i-lucide-folder",
    defaultPrefix: "uploads/",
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
      provenance: "adapter-known"
    },
    docsUrl: "https://nodejs.org/api/fs.html",
    description: "Server-side disk adapter (`@tuanmjnh/tm-storage/local`) confined strictly inside `rootDir`.",
    maturity: "stable",
    featured: true,
    aliases: ["local_fs", "local_project_files", "local-project-files"],
    configFields: [
      {
        key: "rootDir",
        label: "Root Directory",
        type: "text",
        required: true,
        placeholder: "./data/storage-objects"
      },
      {
        key: "prefix",
        label: "Subdirectory Prefix",
        type: "text",
        required: false,
        placeholder: "uploads/"
      }
    ]
  },
  {
    id: "browser-opfs",
    name: "Browser OPFS / Local Folder",
    protocol: "opfs",
    category: "local",
    vendor: "Browser Storage",
    icon: "i-lucide-hard-drive",
    defaultPrefix: "media/",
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
      provenance: "adapter-known"
    },
    docsUrl: "https://developer.mozilla.org/en-US/docs/Web/API/File_System_API/Origin_private_file_system",
    description: "Browser Origin Private File System / File System Access API local folder storage (planned adapter).",
    maturity: "planned",
    aliases: ["opfs", "local_directory_handle", "local-directory-handle", "browser-local"]
  },
  {
    id: "tm-hub-gateway",
    name: "TM Hub Storage Gateway",
    protocol: "hub",
    category: "hub",
    vendor: "TM Platform",
    icon: "i-lucide-cloud-cog",
    endpointPlaceholder: "http://localhost:4000",
    defaultPrefix: "uploads/",
    supportsCopy: true,
    requiresEndpoint: false,
    requiresBucket: false,
    requiresCredentials: true,
    credentialPlaceholder: "env:TM_HUB_APP_SECRET",
    envHint: "TM_HUB_APP_SECRET",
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
      provenance: "provider-reported"
    },
    docsUrl: "https://github.com/tuanmjnh/tm-platform",
    description: "Delegated Storage Gateway via `@tuanmjnh/tm-storage/hub` \u2014 Hub manages credentials and issues short-lived grants.",
    maturity: "stable",
    aliases: ["tm_hub", "tm-hub", "hub-storage"]
  }
];
var BY_ID = new Map(STORAGE_PROVIDER_PRESETS.map((p) => [p.id, p]));
var BY_ALIAS = /* @__PURE__ */ new Map();
for (const preset of STORAGE_PROVIDER_PRESETS) {
  BY_ALIAS.set(preset.id, preset.id);
  for (const alias of preset.aliases ?? []) {
    const norm = alias.trim().toLowerCase();
    if (norm && !BY_ID.has(norm) && !BY_ALIAS.has(norm)) {
      BY_ALIAS.set(norm, preset.id);
    }
  }
}
function resolveStoragePresetKey(raw) {
  const value = typeof raw === "string" ? raw.trim().toLowerCase() : "";
  if (!value) return null;
  if (BY_ID.has(value)) return value;
  return BY_ALIAS.get(value) ?? null;
}
function findStoragePreset(idOrAlias) {
  const key = resolveStoragePresetKey(idOrAlias);
  return key ? BY_ID.get(key) : void 0;
}
function storageProviderDisplayName(idOrAlias) {
  if (typeof idOrAlias !== "string") return "Custom Storage";
  const preset = findStoragePreset(idOrAlias);
  if (preset) return preset.name;
  const trimmed = idOrAlias.trim();
  return trimmed || "Custom Storage";
}
function storageProviderIconFor(idOrAlias, protocol) {
  if (typeof idOrAlias === "string") {
    const preset = findStoragePreset(idOrAlias);
    if (preset) return preset.icon;
  }
  switch (protocol) {
    case "s3":
      return "i-lucide-database";
    case "supabase":
      return "i-simple-icons-supabase";
    case "local":
    case "opfs":
      return "i-lucide-folder";
    case "cloudinary":
      return "i-simple-icons-cloudinary";
    case "hub":
      return "i-lucide-cloud-cog";
    default:
      return "i-lucide-hard-drive";
  }
}
function storagePresetCapabilities(idOrAlias) {
  const preset = typeof idOrAlias === "string" ? findStoragePreset(idOrAlias) : void 0;
  const base = preset?.capabilities ?? {};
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
    provenance: base.provenance ?? "adapter-known"
  };
}
function filterStoragePresets(options = {}) {
  const q = typeof options.query === "string" ? options.query.trim().toLowerCase() : "";
  return STORAGE_PROVIDER_PRESETS.filter((preset) => {
    if (options.category && preset.category !== options.category) return false;
    if (options.protocol && preset.protocol !== options.protocol) return false;
    if (options.maturity && preset.maturity !== options.maturity) return false;
    if (options.onlyAvailable && preset.maturity === "planned") return false;
    if (options.isLocal !== void 0 && Boolean(preset.isLocal) !== options.isLocal) return false;
    if (options.requiresCredentials !== void 0 && preset.requiresCredentials !== options.requiresCredentials) {
      return false;
    }
    if (options.featuredOnly && !preset.featured) return false;
    if (options.capability && !preset.capabilities[options.capability]) return false;
    if (!q) return true;
    return preset.id.toLowerCase().includes(q) || preset.name.toLowerCase().includes(q) || preset.vendor.toLowerCase().includes(q) || preset.protocol.toLowerCase().includes(q) || preset.category.toLowerCase().includes(q) || preset.description.toLowerCase().includes(q) || (preset.aliases ?? []).some((alias) => alias.toLowerCase().includes(q));
  });
}

// src/catalog.ts
var STORAGE_APP_ID_PREFIX = "app:";
function appStorageCatalogId(connectionId) {
  return connectionId.startsWith(STORAGE_APP_ID_PREFIX) ? connectionId : `${STORAGE_APP_ID_PREFIX}${connectionId}`;
}
function stripAppStorageCatalogId(catalogId) {
  return catalogId.startsWith(STORAGE_APP_ID_PREFIX) ? catalogId.slice(STORAGE_APP_ID_PREFIX.length) : catalogId;
}
function storageEndpointHost(endpoint) {
  const raw = String(endpoint || "").trim();
  if (!raw) return "";
  try {
    const withScheme = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    return new URL(withScheme).host.toLowerCase();
  } catch {
    return "";
  }
}
function normalizeCapabilities(presetIdOrAlias, override) {
  const base = storagePresetCapabilities(presetIdOrAlias);
  return {
    ...base,
    ...override,
    provenance: override?.provenance ?? base.provenance
  };
}
function toAppStorageCatalogConnection(conn) {
  const rawKey = String(conn.providerKey || "").trim();
  const providerKey = resolveStoragePresetKey(rawKey) ?? (rawKey || "s3-compatible");
  const preset = findStoragePreset(providerKey);
  const host = storageEndpointHost(conn.endpoint);
  return {
    connectionId: appStorageCatalogId(conn.connectionId),
    providerKey,
    providerName: storageProviderDisplayName(providerKey),
    providerIcon: storageProviderIconFor(providerKey, preset?.protocol),
    protocol: preset?.protocol ?? "custom",
    name: conn.name?.trim() || host || storageProviderDisplayName(providerKey),
    source: "app",
    origin: "app",
    endpoint: conn.endpoint?.trim() || null,
    bucket: conn.bucket?.trim() || null,
    region: conn.region?.trim() || preset?.defaultRegion || null,
    prefix: conn.prefix?.trim() || preset?.defaultPrefix || null,
    isLocal: conn.isLocal ?? Boolean(preset?.isLocal),
    hasSecret: conn.hasSecret ?? Boolean(preset && !preset.requiresCredentials ? true : false),
    enabled: conn.enabled ?? true,
    capabilities: normalizeCapabilities(providerKey, conn.capabilities)
  };
}
function dedupeSignature(conn) {
  const bucket = (conn.bucket ?? "").trim().toLowerCase();
  const host = storageEndpointHost(conn.endpoint);
  if (!bucket && !host) return null;
  return `${conn.providerKey}::${bucket}::${host}`;
}
function mergeStorageCatalog(hubConnections, appConnections) {
  const appSignatures = /* @__PURE__ */ new Set();
  for (const app of appConnections) {
    const sig = dedupeSignature(app);
    if (sig) appSignatures.add(sig);
  }
  const mappedHub = hubConnections.map((hub) => {
    const rawProvider = String(hub.provider || "").trim();
    const resolvedKey = resolveStoragePresetKey(rawProvider);
    const providerKey = resolvedKey ?? (rawProvider || "tm-hub-gateway");
    const preset = resolvedKey ? findStoragePreset(resolvedKey) : void 0;
    const sig = dedupeSignature({
      providerKey,
      bucket: hub.bucket,
      endpoint: hub.endpoint
    });
    return {
      connectionId: hub.connectionId,
      providerKey,
      providerName: resolvedKey ? storageProviderDisplayName(resolvedKey) : rawProvider || "Custom Storage",
      providerIcon: storageProviderIconFor(providerKey, preset?.protocol ?? "hub"),
      protocol: preset?.protocol ?? "hub",
      name: hub.name || hub.label || storageProviderDisplayName(providerKey),
      label: hub.label ?? null,
      source: "hub",
      origin: hub.origin ?? "own",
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
        provenance: "provider-reported"
      }),
      shadowed: sig ? appSignatures.has(sig) : false
    };
  });
  return [...appConnections, ...mappedHub];
}
function selectableStorageConnections(catalog, options = {}) {
  return catalog.filter((conn) => {
    if (conn.shadowed) return false;
    if (!options.includeDisabled && !conn.enabled) return false;
    if (options.requireCapability && !conn.capabilities[options.requireCapability]) return false;
    return true;
  });
}

// src/adapters/memory.ts
function createMemoryStorageAdapter(options = {}) {
  const id = options.id ?? "memory";
  const objects = /* @__PURE__ */ new Map();
  const uploads = /* @__PURE__ */ new Map();
  let uploadSeq = 0;
  const capabilities = {
    upload: true,
    download: true,
    delete: true,
    list: true,
    stat: true,
    signedUrl: false,
    directUpload: false,
    multipartUpload: true,
    streaming: false,
    copy: true,
    move: true,
    metadata: true,
    versioning: false,
    resumableUpload: false,
    checksums: false,
    provenance: "adapter-known"
  };
  return {
    id,
    protocol: "memory",
    getCapabilities: () => capabilities,
    async upload(input) {
      const key = assertSafeObjectKey(input.key, { prefix: options.prefix });
      const bytes = toUint8Array(input.body);
      const meta = {
        key,
        size: bytes.byteLength,
        contentType: input.contentType ?? "application/octet-stream",
        etag: `"mem-${bytes.byteLength}"`,
        lastModified: (/* @__PURE__ */ new Date()).toISOString(),
        metadata: input.metadata
      };
      objects.set(key, { body: bytes, metadata: meta });
      return meta;
    },
    async download(key) {
      const safeKey = assertSafeObjectKey(key, { prefix: options.prefix });
      const entry = objects.get(safeKey);
      if (!entry) throw new StorageError("storage.not_found", `Object "${safeKey}" not found`, { providerId: id });
      return {
        key: safeKey,
        body: new Uint8Array(entry.body),
        contentType: entry.metadata.contentType,
        size: entry.body.byteLength,
        etag: entry.metadata.etag,
        metadata: entry.metadata.metadata
      };
    },
    async delete(key) {
      const safeKey = assertSafeObjectKey(key, { prefix: options.prefix });
      objects.delete(safeKey);
    },
    async list(input = {}) {
      const prefix = input.prefix ? input.prefix.replace(/^\/+/, "") : "";
      const all = Array.from(objects.values()).map((e) => e.metadata).filter((m) => !prefix || m.key.startsWith(prefix)).sort((a, b) => a.key.localeCompare(b.key));
      const start = input.cursor ? Number(input.cursor) : 0;
      const limit = input.limit ?? 100;
      const slice = all.slice(start, start + limit);
      const hasMore = start + limit < all.length;
      return {
        items: slice,
        prefixes: [],
        nextCursor: hasMore ? String(start + limit) : void 0,
        hasMore
      };
    },
    async stat(key) {
      const safeKey = assertSafeObjectKey(key, { prefix: options.prefix });
      return objects.get(safeKey)?.metadata ?? null;
    },
    async exists(key) {
      const safeKey = assertSafeObjectKey(key, { prefix: options.prefix });
      return objects.has(safeKey);
    },
    async copy(sourceKey, destinationKey) {
      const src = assertSafeObjectKey(sourceKey, { prefix: options.prefix });
      const dst = assertSafeObjectKey(destinationKey, { prefix: options.prefix });
      const entry = objects.get(src);
      if (!entry) throw new StorageError("storage.not_found", `Object "${src}" not found`, { providerId: id });
      const meta = { ...entry.metadata, key: dst, lastModified: (/* @__PURE__ */ new Date()).toISOString() };
      objects.set(dst, { body: new Uint8Array(entry.body), metadata: meta });
      return meta;
    },
    async move(sourceKey, destinationKey) {
      const meta = await this.copy(sourceKey, destinationKey);
      await this.delete(sourceKey);
      return meta;
    },
    async createMultipartUpload(key, opts) {
      const safeKey = assertSafeObjectKey(key, { prefix: options.prefix });
      const uploadId = `mem-up-${++uploadSeq}`;
      uploads.set(uploadId, { key: safeKey, contentType: opts?.contentType, parts: /* @__PURE__ */ new Map() });
      return { uploadId, key: safeKey };
    },
    async uploadPart(input) {
      const state = uploads.get(input.uploadId);
      if (!state) throw new StorageError("storage.not_found", `Upload "${input.uploadId}" not found`, { providerId: id });
      state.parts.set(input.partNumber, new Uint8Array(input.body));
      return { partNumber: input.partNumber, etag: `"part-${input.partNumber}"` };
    },
    async completeMultipartUpload(input) {
      const state = uploads.get(input.uploadId);
      if (!state) throw new StorageError("storage.not_found", `Upload "${input.uploadId}" not found`, { providerId: id });
      const ordered = [...input.parts].sort((a, b) => a.partNumber - b.partNumber);
      const chunks = ordered.map((p) => state.parts.get(p.partNumber) ?? new Uint8Array(0));
      const total = chunks.reduce((acc, c) => acc + c.byteLength, 0);
      const merged = new Uint8Array(total);
      let offset = 0;
      for (const chunk of chunks) {
        merged.set(chunk, offset);
        offset += chunk.byteLength;
      }
      uploads.delete(input.uploadId);
      return this.upload({ key: state.key, body: merged, contentType: state.contentType });
    },
    async abortMultipartUpload(input) {
      uploads.delete(input.uploadId);
    },
    async testConnection() {
      return { status: "healthy", ok: true, checkedAt: (/* @__PURE__ */ new Date()).toISOString(), latencyMs: 0 };
    },
    async healthCheck() {
      return { status: "healthy", ok: true, checkedAt: (/* @__PURE__ */ new Date()).toISOString(), latencyMs: 0 };
    }
  };
}
export {
  STORAGE_APP_ID_PREFIX,
  STORAGE_PROVIDER_PRESETS,
  StorageError,
  UnsupportedStorageCapabilityError,
  appStorageCatalogId,
  assertSafeEndpointUrl,
  assertSafeObjectKey,
  createMemoryStorageAdapter,
  filterStoragePresets,
  findStoragePreset,
  mergeStorageCatalog,
  resolveStoragePresetKey,
  selectableStorageConnections,
  storageEndpointHost,
  storagePresetCapabilities,
  storageProviderDisplayName,
  storageProviderIconFor,
  stripAppStorageCatalogId,
  toAppStorageCatalogConnection,
  toUint8Array
};
//# sourceMappingURL=index.js.map