const TRUSTED_GOOGLE_MAPS_HOSTS = new Set([
  'www.google.com',
  'maps.google.com',
  'google.com',
  'www.google.com.vn',
  'maps.google.com.vn'
])

export interface MapEmbedExtractionResult {
  ok: boolean
  url: string | null
  extractedFromIframe: boolean
  reason?: string
}

export interface GoogleMapsEmbedMeta {
  lat: number | null
  lng: number | null
  cid: string | null
  ftid: string | null
  placeName: string | null
  query: string | null
}

export function isTrustedGoogleMapsEmbedUrl(raw: string): boolean {
  const trimmed = raw.trim()
  if (!trimmed || trimmed.length > 2048) return false
  if (/[<>]/.test(trimmed) || /[\r\n\0]/.test(trimmed)) return false

  let parsed: URL
  try {
    parsed = new URL(trimmed)
  } catch {
    return false
  }

  if (parsed.protocol !== 'https:') return false
  if (parsed.username || parsed.password) return false

  const host = parsed.hostname.toLowerCase()
  if (!TRUSTED_GOOGLE_MAPS_HOSTS.has(host)) return false

  const pathname = parsed.pathname.toLowerCase()
  const isEmbedPath = pathname.startsWith('/maps/embed')
  const isOutputEmbed = (pathname === '/maps' || pathname.startsWith('/maps/'))
    && parsed.searchParams.get('output')?.toLowerCase() === 'embed'

  return isEmbedPath || isOutputEmbed
}

export function extractGoogleMapsEmbedUrl(input: string | null | undefined): MapEmbedExtractionResult {
  if (input === null || input === undefined) {
    return { ok: true, url: null, extractedFromIframe: false }
  }
  const trimmed = String(input).trim()
  if (!trimmed) {
    return { ok: true, url: null, extractedFromIframe: false }
  }

  let candidate = trimmed
  let extractedFromIframe = false

  if (/<iframe\b/i.test(trimmed)) {
    const match = trimmed.match(/<iframe\b[^>]*\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)')/i)
    const extracted = (match?.[1] ?? match?.[2] ?? '').trim().replace(/&amp;/g, '&')
    if (!extracted) {
      return {
        ok: false,
        url: null,
        extractedFromIframe: true,
        reason: 'Invalid Google Maps iframe snippet (missing src)'
      }
    }
    candidate = extracted
    extractedFromIframe = true
  } else if (/[<>]/.test(trimmed)) {
    return {
      ok: false,
      url: null,
      extractedFromIframe: false,
      reason: 'Paste a valid HTTPS Google Maps Embed URL or iframe snippet'
    }
  }

  if (!isTrustedGoogleMapsEmbedUrl(candidate)) {
    return {
      ok: false,
      url: null,
      extractedFromIframe,
      reason: 'URL must use HTTPS on Google Maps Embed (e.g. https://www.google.com/maps/embed?pb=...)'
    }
  }

  return {
    ok: true,
    url: new URL(candidate).toString(),
    extractedFromIframe
  }
}

export function buildGoogleMapsSearchUrl(addressText: string): string {
  const cleaned = addressText.trim()
  if (!cleaned) return 'https://www.google.com/maps'
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(cleaned)}`
}

function decodeBase64UrlUtf8(raw: string): string | null {
  try {
    const normalized = raw.replace(/-/g, '+').replace(/_/g, '/')
    const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), '=')
    if (typeof atob === 'function') {
      const binary = atob(padded)
      const bytes = new Uint8Array(binary.length)
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i)
      }
      return new TextDecoder('utf-8', { fatal: false }).decode(bytes).trim() || null
    }
    const nodeBuffer = (globalThis as { Buffer?: { from: (data: string, enc: string) => { toString: (enc: string) => string } } }).Buffer
    if (nodeBuffer) {
      return nodeBuffer.from(padded, 'base64').toString('utf8').trim() || null
    }
  } catch {
    return null
  }
  return null
}

function parseLatLngPair(raw: string | null | undefined): { lat: number; lng: number } | null {
  if (!raw) return null
  const match = raw.trim().match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/)
  if (!match) return null
  const lat = Number(match[1])
  const lng = Number(match[2])
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null
  return { lat, lng }
}

export function parseGoogleMapsEmbedMeta(embedUrl: string | null | undefined): GoogleMapsEmbedMeta {
  const empty: GoogleMapsEmbedMeta = {
    lat: null,
    lng: null,
    cid: null,
    ftid: null,
    placeName: null,
    query: null
  }
  const extracted = extractGoogleMapsEmbedUrl(embedUrl)
  if (!extracted.ok || !extracted.url) return empty

  let parsed: URL
  try {
    parsed = new URL(extracted.url)
  } catch {
    return empty
  }

  let lat: number | null = null
  let lng: number | null = null
  let cid: string | null = null
  let ftid: string | null = null
  let placeName: string | null = null
  let query: string | null = null

  const pb = parsed.searchParams.get('pb')
  if (pb) {
    const lngMatch = pb.match(/!2d(-?\d+(?:\.\d+)?)/)
    const latMatch = pb.match(/!3d(-?\d+(?:\.\d+)?)/)
    if (latMatch && lngMatch) {
      const parsedLat = Number(latMatch[1])
      const parsedLng = Number(lngMatch[1])
      if (Number.isFinite(parsedLat) && Number.isFinite(parsedLng) && parsedLat >= -90 && parsedLat <= 90 && parsedLng >= -180 && parsedLng <= 180) {
        lat = parsedLat
        lng = parsedLng
      }
    }

    const ftidMatch = pb.match(/!1s(0x[0-9a-f]+(?::|%3a)0x[0-9a-f]+)/i)
    if (ftidMatch) {
      const normalizedFtid = ftidMatch[1]!.replace(/%3a/i, ':')
      ftid = normalizedFtid
      const hexPart = normalizedFtid.split(':')[1]
      if (hexPart) {
        try {
          cid = BigInt(hexPart).toString(10)
        } catch {
          cid = null
        }
      }
    }

    const b64NameMatch = pb.match(/!2z([A-Za-z0-9_-]+)/)
    if (b64NameMatch) {
      placeName = decodeBase64UrlUtf8(b64NameMatch[1]!)
    } else {
      const plainNameMatch = pb.match(/!2s([^!]+)/)
      if (plainNameMatch) {
        try {
          placeName = decodeURIComponent(plainNameMatch[1]!.replace(/\+/g, ' ')).trim() || null
        } catch {
          placeName = plainNameMatch[1]!.trim() || null
        }
      }
    }
  }

  const qParam = parsed.searchParams.get('q')?.trim() || null
  if (qParam) {
    query = qParam
    if (lat === null || lng === null) {
      const pair = parseLatLngPair(qParam)
      if (pair) {
        lat = pair.lat
        lng = pair.lng
      }
    }
  }

  if (lat === null || lng === null) {
    const llPair = parseLatLngPair(parsed.searchParams.get('ll')) || parseLatLngPair(parsed.searchParams.get('center'))
    if (llPair) {
      lat = llPair.lat
      lng = llPair.lng
    }
  }

  return { lat, lng, cid, ftid, placeName, query }
}

export function buildGoogleMapsOpenUrl(embedUrl: string | null | undefined, fallbackAddress?: string | null): string {
  const meta = parseGoogleMapsEmbedMeta(embedUrl)

  if (meta.cid) {
    if (meta.lat !== null && meta.lng !== null) {
      return `https://maps.google.com/maps?ll=${meta.lat},${meta.lng}&z=17&cid=${meta.cid}`
    }
    return `https://maps.google.com/?cid=${meta.cid}`
  }

  if (meta.lat !== null && meta.lng !== null) {
    return `https://www.google.com/maps/search/?api=1&query=${meta.lat},${meta.lng}`
  }

  if (meta.query) {
    return buildGoogleMapsSearchUrl(meta.query)
  }

  return buildGoogleMapsSearchUrl(fallbackAddress ?? '')
}

export function migrateCompanyLegacyMapEmbed(companyObj: any) {
  if (!companyObj || typeof companyObj !== 'object') return companyObj
  const legacyRaw = typeof companyObj.mapEmbed === 'string' ? companyObj.mapEmbed : ''
  const extractedLegacy = extractGoogleMapsEmbedUrl(legacyRaw)
  const legacyUrl = extractedLegacy.ok ? extractedLegacy.url : null

  if (Array.isArray(companyObj.address)) {
    let appliedLegacy = false
    const defaultIndex = companyObj.address.findIndex((a: any) => a?.isDefault)
    const fallbackIndex = defaultIndex >= 0 ? defaultIndex : 0

    companyObj.address = companyObj.address.map((addr: any, idx: number) => {
      const rawMap = typeof addr?.mapEmbed === 'string' ? addr.mapEmbed : ''
      const ex = extractGoogleMapsEmbedUrl(rawMap)
      let mapUrl = ex.ok ? (ex.url || '') : ''
      if (!mapUrl && legacyUrl && !appliedLegacy && idx === fallbackIndex) {
        mapUrl = legacyUrl
        appliedLegacy = true
      }
      return {
        ...addr,
        mapEmbed: mapUrl
      }
    })
  }

  delete companyObj.mapEmbed
  return companyObj
}
