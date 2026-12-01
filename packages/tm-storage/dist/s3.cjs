"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }




var _chunkF26V7OBDcjs = require('./chunk-F26V7OBD.cjs');

// src/adapters/s3.ts
function toHex(bytes) {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let out = "";
  for (const b of arr) out += b.toString(16).padStart(2, "0");
  return out;
}
async function sha256Hex(data) {
  const bytes = typeof data === "string" ? new TextEncoder().encode(data) : data;
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
  return toHex(digest);
}
async function hmacSha256(key, data) {
  const rawKey = typeof key === "string" ? new TextEncoder().encode(key) : key;
  const cryptoKey = await globalThis.crypto.subtle.importKey(
    "raw",
    rawKey,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await globalThis.crypto.subtle.sign("HMAC", cryptoKey, new TextEncoder().encode(data));
  return new Uint8Array(sig);
}
async function deriveSigningKey(secretAccessKey, dateStamp, region) {
  const kDate = await hmacSha256(`AWS4${secretAccessKey}`, dateStamp);
  const kRegion = await hmacSha256(kDate, region);
  const kService = await hmacSha256(kRegion, "s3");
  return hmacSha256(kService, "aws4_request");
}
function encodeRfc3986(value) {
  return encodeURIComponent(value).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
}
function encodeS3Path(key) {
  return key.split("/").map(encodeRfc3986).join("/");
}
function formatAmzDate(date) {
  const iso = date.toISOString().replace(/[:-]|\.\d{3}/g, "");
  return { amzDate: iso, dateStamp: iso.slice(0, 8) };
}
function decodeXmlEntities(text) {
  return text.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'");
}
function extractXmlTags(xml, tag) {
  const re = new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`, "g");
  const out = [];
  let m;
  while ((m = re.exec(xml)) !== null) out.push(_nullishCoalesce(m[1], () => ( "")));
  return out;
}
function extractXmlTag(xml, tag) {
  const match = xml.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`));
  return _optionalChain([match, 'optionalAccess', _ => _[1]]) ? decodeXmlEntities(match[1]) : void 0;
}
function createS3CompatibleStorageAdapter(options) {
  const id = _nullishCoalesce(options.id, () => ( "s3-compatible"));
  const region = _nullishCoalesce(options.region, () => ( "us-east-1"));
  const pathStyle = options.pathStyle !== false;
  const timeoutMs = _nullishCoalesce(options.timeoutMs, () => ( 6e4));
  const fetchImpl = _nullishCoalesce(options.fetchImpl, () => ( globalThis.fetch));
  const nowFn = _nullishCoalesce(options.now, () => ( (() => /* @__PURE__ */ new Date())));
  const rawEndpoint = options.endpoint.trim().replace(/\/+$/, "");
  const normalizedEndpoint = /^[a-z][a-z0-9+.-]*:\/\//i.test(rawEndpoint) ? rawEndpoint : `https://${rawEndpoint}`;
  const baseUrl = _chunkF26V7OBDcjs.assertSafeEndpointUrl.call(void 0, normalizedEndpoint, { allowPrivate: options.allowPrivateEndpoint });
  if (!options.bucket || !options.accessKeyId || !options.secretAccessKey) {
    throw new (0, _chunkF26V7OBDcjs.StorageError)("storage.invalid_config", "S3 adapter requires bucket, accessKeyId, and secretAccessKey", {
      providerId: id
    });
  }
  const capabilities = {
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
      maxParts: 1e4
    },
    provenance: "adapter-known"
  };
  function buildTargetUrl(key, query) {
    const u = new URL(baseUrl.toString());
    const cleanBase = u.pathname.replace(/\/+$/, "");
    const encodedKey = key ? encodeS3Path(key) : "";
    if (pathStyle) {
      u.pathname = encodedKey ? `${cleanBase}/${encodeRfc3986(options.bucket)}/${encodedKey}` : `${cleanBase}/${encodeRfc3986(options.bucket)}`;
    } else {
      u.hostname = `${options.bucket}.${u.hostname}`;
      u.pathname = encodedKey ? `${cleanBase}/${encodedKey}` : `${cleanBase}/`;
    }
    if (query) {
      for (const [k, v] of Object.entries(query)) {
        if (v !== void 0) u.searchParams.set(k, v);
      }
    }
    return u;
  }
  function canonicalQueryString(url) {
    return Array.from(url.searchParams.entries()).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${encodeRfc3986(k)}=${encodeRfc3986(v)}`).join("&");
  }
  async function signedFetch(method, url, opts = {}) {
    const date = nowFn();
    const { amzDate, dateStamp } = formatAmzDate(date);
    const bodyBytes = opts.body !== void 0 ? typeof opts.body === "string" ? new TextEncoder().encode(opts.body) : opts.body : new Uint8Array(0);
    const payloadHash = await sha256Hex(bodyBytes);
    const headers = {
      host: url.host,
      "x-amz-date": amzDate,
      "x-amz-content-sha256": payloadHash,
      ...options.sessionToken ? { "x-amz-security-token": options.sessionToken } : {},
      ..._nullishCoalesce(opts.headers, () => ( {}))
    };
    const signedHeaderKeys = Object.keys(headers).map((k) => k.toLowerCase()).sort();
    const canonicalHeaders = signedHeaderKeys.map((k) => {
      const origKey = Object.keys(headers).find((h) => h.toLowerCase() === k);
      return `${k}:${String(headers[origKey]).trim()}
`;
    }).join("");
    const signedHeaders = signedHeaderKeys.join(";");
    const canonicalRequest = [
      method.toUpperCase(),
      url.pathname || "/",
      canonicalQueryString(url),
      canonicalHeaders,
      signedHeaders,
      payloadHash
    ].join("\n");
    const scope = `${dateStamp}/${region}/s3/aws4_request`;
    const stringToSign = ["AWS4-HMAC-SHA256", amzDate, scope, await sha256Hex(canonicalRequest)].join("\n");
    const signingKey = await deriveSigningKey(options.secretAccessKey, dateStamp, region);
    const signature = toHex(await hmacSha256(signingKey, stringToSign));
    headers.authorization = `AWS4-HMAC-SHA256 Credential=${options.accessKeyId}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const signal = opts.signal ? AbortSignal.any([opts.signal, controller.signal]) : controller.signal;
    try {
      const res = await fetchImpl(url.toString(), {
        method,
        headers,
        body: bodyBytes.byteLength > 0 ? bodyBytes : void 0,
        signal
      });
      return res;
    } catch (err) {
      if (_optionalChain([err, 'optionalAccess', _2 => _2.name]) === "AbortError") {
        throw new (0, _chunkF26V7OBDcjs.StorageError)("storage.timeout", `S3 request timed out after ${timeoutMs}ms`, {
          providerId: id,
          retryable: true,
          cause: err
        });
      }
      throw new (0, _chunkF26V7OBDcjs.StorageError)("storage.network", String(_optionalChain([err, 'optionalAccess', _3 => _3.message]) || "S3 network failure"), {
        providerId: id,
        retryable: true,
        cause: err
      });
    } finally {
      clearTimeout(timer);
    }
  }
  function mapHttpError(res, key) {
    if (res.status === 404) return new (0, _chunkF26V7OBDcjs.StorageError)("storage.not_found", `Object "${key || ""}" not found`, { providerId: id, status: 404 });
    if (res.status === 401) return new (0, _chunkF26V7OBDcjs.StorageError)("storage.auth_failed", "S3 authentication failed", { providerId: id, status: 401 });
    if (res.status === 403) return new (0, _chunkF26V7OBDcjs.StorageError)("storage.forbidden", "S3 access denied", { providerId: id, status: 403 });
    return new (0, _chunkF26V7OBDcjs.StorageError)("storage.unknown", `S3 HTTP ${res.status}`, { providerId: id, status: res.status, retryable: res.status >= 500 });
  }
  async function presign(method, input) {
    const safeKey = _chunkF26V7OBDcjs.assertSafeObjectKey.call(void 0, input.key, { prefix: options.prefix });
    const expires = Math.max(1, Math.min(_nullishCoalesce(input.expiresInSeconds, () => ( 300)), 604800));
    const date = nowFn();
    const { amzDate, dateStamp } = formatAmzDate(date);
    const scope = `${dateStamp}/${region}/s3/aws4_request`;
    const url = buildTargetUrl(safeKey, {
      "X-Amz-Algorithm": "AWS4-HMAC-SHA256",
      "X-Amz-Credential": `${options.accessKeyId}/${scope}`,
      "X-Amz-Date": amzDate,
      "X-Amz-Expires": String(expires),
      "X-Amz-SignedHeaders": "host"
    });
    const canonicalRequest = [
      method,
      url.pathname || "/",
      canonicalQueryString(url),
      `host:${url.host}
`,
      "host",
      "UNSIGNED-PAYLOAD"
    ].join("\n");
    const stringToSign = ["AWS4-HMAC-SHA256", amzDate, scope, await sha256Hex(canonicalRequest)].join("\n");
    const signingKey = await deriveSigningKey(options.secretAccessKey, dateStamp, region);
    const signature = toHex(await hmacSha256(signingKey, stringToSign));
    url.searchParams.set("X-Amz-Signature", signature);
    return {
      url: url.toString(),
      method,
      expiresAt: new Date(date.getTime() + expires * 1e3).toISOString(),
      headers: input.contentType ? { "content-type": input.contentType } : void 0
    };
  }
  return {
    id,
    protocol: "s3",
    getCapabilities: () => capabilities,
    async upload(input) {
      const safeKey = _chunkF26V7OBDcjs.assertSafeObjectKey.call(void 0, input.key, { prefix: options.prefix });
      const bytes = _chunkF26V7OBDcjs.toUint8Array.call(void 0, input.body);
      const headers = {};
      if (input.contentType) headers["content-type"] = input.contentType;
      if (input.cacheControl) headers["cache-control"] = input.cacheControl;
      for (const [k, v] of Object.entries(_nullishCoalesce(input.metadata, () => ( {})))) {
        headers[`x-amz-meta-${k.toLowerCase()}`] = v;
      }
      const res = await signedFetch("PUT", buildTargetUrl(safeKey), { headers, body: bytes, signal: input.signal });
      if (!res.ok) throw mapHttpError(res, safeKey);
      return {
        key: safeKey,
        size: bytes.byteLength,
        contentType: input.contentType,
        etag: _nullishCoalesce(res.headers.get("etag"), () => ( void 0)),
        metadata: input.metadata
      };
    },
    async download(key, opts) {
      const safeKey = _chunkF26V7OBDcjs.assertSafeObjectKey.call(void 0, key, { prefix: options.prefix });
      const res = await signedFetch("GET", buildTargetUrl(safeKey), { signal: _optionalChain([opts, 'optionalAccess', _4 => _4.signal]) });
      if (!res.ok) throw mapHttpError(res, safeKey);
      const buf = new Uint8Array(await res.arrayBuffer());
      return {
        key: safeKey,
        body: buf,
        size: buf.byteLength,
        contentType: _nullishCoalesce(res.headers.get("content-type"), () => ( void 0)),
        etag: _nullishCoalesce(res.headers.get("etag"), () => ( void 0))
      };
    },
    async delete(key, opts) {
      const safeKey = _chunkF26V7OBDcjs.assertSafeObjectKey.call(void 0, key, { prefix: options.prefix });
      const res = await signedFetch("DELETE", buildTargetUrl(safeKey), { signal: _optionalChain([opts, 'optionalAccess', _5 => _5.signal]) });
      if (!res.ok && res.status !== 204 && res.status !== 404) throw mapHttpError(res, safeKey);
    },
    async list(input = {}) {
      const url = buildTargetUrl(void 0, {
        "list-type": "2",
        prefix: input.prefix,
        "continuation-token": input.cursor,
        "max-keys": input.limit !== void 0 ? String(input.limit) : void 0
      });
      const res = await signedFetch("GET", url, { signal: input.signal });
      if (!res.ok) throw mapHttpError(res);
      const xml = await res.text();
      const items = extractXmlTags(xml, "Contents").map((block) => ({
        key: _nullishCoalesce(extractXmlTag(block, "Key"), () => ( "")),
        size: Number(_nullishCoalesce(extractXmlTag(block, "Size"), () => ( 0))),
        etag: extractXmlTag(block, "ETag"),
        lastModified: extractXmlTag(block, "LastModified")
      }));
      const prefixes = extractXmlTags(xml, "CommonPrefixes").map((b) => _nullishCoalesce(extractXmlTag(b, "Prefix"), () => ( ""))).filter(Boolean);
      const nextCursor = extractXmlTag(xml, "NextContinuationToken");
      const isTruncated = extractXmlTag(xml, "IsTruncated") === "true";
      return { items, prefixes, nextCursor, hasMore: isTruncated };
    },
    async stat(key, opts) {
      const safeKey = _chunkF26V7OBDcjs.assertSafeObjectKey.call(void 0, key, { prefix: options.prefix });
      const res = await signedFetch("HEAD", buildTargetUrl(safeKey), { signal: _optionalChain([opts, 'optionalAccess', _6 => _6.signal]) });
      if (res.status === 404) return null;
      if (!res.ok) throw mapHttpError(res, safeKey);
      return {
        key: safeKey,
        size: Number(_nullishCoalesce(res.headers.get("content-length"), () => ( 0))),
        contentType: _nullishCoalesce(res.headers.get("content-type"), () => ( void 0)),
        etag: _nullishCoalesce(res.headers.get("etag"), () => ( void 0)),
        lastModified: _nullishCoalesce(res.headers.get("last-modified"), () => ( void 0))
      };
    },
    async exists(key, opts) {
      return await this.stat(key, opts) !== null;
    },
    getSignedUrl: (input) => presign("GET", input),
    getUploadUrl: (input) => presign("PUT", input),
    async copy(sourceKey, destinationKey, opts) {
      const src = _chunkF26V7OBDcjs.assertSafeObjectKey.call(void 0, sourceKey, { prefix: options.prefix });
      const dst = _chunkF26V7OBDcjs.assertSafeObjectKey.call(void 0, destinationKey, { prefix: options.prefix });
      const res = await signedFetch("PUT", buildTargetUrl(dst), {
        headers: { "x-amz-copy-source": `/${encodeRfc3986(options.bucket)}/${encodeS3Path(src)}` },
        signal: _optionalChain([opts, 'optionalAccess', _7 => _7.signal])
      });
      if (!res.ok) throw mapHttpError(res, dst);
      return { key: dst, size: 0 };
    },
    async move(sourceKey, destinationKey, opts) {
      const meta = await this.copy(sourceKey, destinationKey, opts);
      await this.delete(sourceKey, opts);
      return meta;
    },
    async createMultipartUpload(key, opts) {
      const safeKey = _chunkF26V7OBDcjs.assertSafeObjectKey.call(void 0, key, { prefix: options.prefix });
      const res = await signedFetch("POST", buildTargetUrl(safeKey, { uploads: "" }), {
        headers: _optionalChain([opts, 'optionalAccess', _8 => _8.contentType]) ? { "content-type": opts.contentType } : void 0,
        signal: _optionalChain([opts, 'optionalAccess', _9 => _9.signal])
      });
      if (!res.ok) throw mapHttpError(res, safeKey);
      const xml = await res.text();
      const uploadId = extractXmlTag(xml, "UploadId");
      if (!uploadId) throw new (0, _chunkF26V7OBDcjs.StorageError)("storage.unknown", "Missing UploadId in S3 response", { providerId: id });
      return { uploadId, key: safeKey };
    },
    async uploadPart(input) {
      const safeKey = _chunkF26V7OBDcjs.assertSafeObjectKey.call(void 0, input.key, { prefix: options.prefix });
      const res = await signedFetch(
        "PUT",
        buildTargetUrl(safeKey, { partNumber: String(input.partNumber), uploadId: input.uploadId }),
        { body: input.body, signal: input.signal }
      );
      if (!res.ok) throw mapHttpError(res, safeKey);
      return { partNumber: input.partNumber, etag: _nullishCoalesce(res.headers.get("etag"), () => ( "")) };
    },
    async completeMultipartUpload(input) {
      const safeKey = _chunkF26V7OBDcjs.assertSafeObjectKey.call(void 0, input.key, { prefix: options.prefix });
      const partsXml = [...input.parts].sort((a, b) => a.partNumber - b.partNumber).map((p) => `<Part><PartNumber>${p.partNumber}</PartNumber><ETag>${p.etag}</ETag></Part>`).join("");
      const body = `<CompleteMultipartUpload>${partsXml}</CompleteMultipartUpload>`;
      const res = await signedFetch("POST", buildTargetUrl(safeKey, { uploadId: input.uploadId }), {
        headers: { "content-type": "application/xml" },
        body,
        signal: input.signal
      });
      if (!res.ok) throw mapHttpError(res, safeKey);
      return { key: safeKey, size: 0 };
    },
    async abortMultipartUpload(input) {
      const safeKey = _chunkF26V7OBDcjs.assertSafeObjectKey.call(void 0, input.key, { prefix: options.prefix });
      const res = await signedFetch("DELETE", buildTargetUrl(safeKey, { uploadId: input.uploadId }), {
        signal: input.signal
      });
      if (!res.ok && res.status !== 204) throw mapHttpError(res, safeKey);
    },
    async testConnection(opts) {
      const started = Date.now();
      try {
        await this.list({ limit: 1, signal: _optionalChain([opts, 'optionalAccess', _10 => _10.signal]) });
        return { status: "healthy", ok: true, checkedAt: nowFn().toISOString(), latencyMs: Date.now() - started };
      } catch (err) {
        const sErr = err instanceof _chunkF26V7OBDcjs.StorageError ? err : new (0, _chunkF26V7OBDcjs.StorageError)("storage.unknown", String(err));
        return {
          status: sErr.code === "storage.auth_failed" || sErr.code === "storage.forbidden" ? "auth_failed" : "offline",
          ok: false,
          checkedAt: nowFn().toISOString(),
          latencyMs: Date.now() - started,
          errorCode: sErr.code,
          message: sErr.message
        };
      }
    },
    async healthCheck(opts) {
      return this.testConnection(opts);
    }
  };
}


exports.createS3CompatibleStorageAdapter = createS3CompatibleStorageAdapter;
//# sourceMappingURL=s3.cjs.map