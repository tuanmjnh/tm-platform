"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }











var _chunkTKO5D7V3cjs = require('./chunk-TKO5D7V3.cjs');



var _chunkQ3YHYSSQcjs = require('./chunk-Q3YHYSSQ.cjs');






var _chunkQWOIQDK3cjs = require('./chunk-QWOIQDK3.cjs');

// src/adapters/openai.ts
function trimBase(baseUrl) {
  return String(baseUrl || "").trim().replace(/\/+$/, "");
}
var openAICompatibleAdapter = {
  family: "openai-compatible",
  buildChatRequest(endpoint, request) {
    const headers = { "content-type": "application/json" };
    if (endpoint.apiKey) headers.authorization = `Bearer ${endpoint.apiKey}`;
    const body = {
      model: request.model,
      messages: request.messages,
      max_tokens: request.maxTokens,
      temperature: request.temperature
    };
    if (request.jsonMode) body.response_format = { type: "json_object" };
    return {
      url: `${trimBase(endpoint.baseUrl)}/chat/completions`,
      headers,
      body
    };
  },
  parseChatResponse(json) {
    const payload = json;
    const content = _optionalChain([payload, 'optionalAccess', _ => _.choices, 'optionalAccess', _2 => _2[0], 'optionalAccess', _3 => _3.message, 'optionalAccess', _4 => _4.content]);
    if (typeof content !== "string" || !content) {
      throw new Error("Chat response has no message content");
    }
    const usage = payload.usage ? {
      inputTokens: payload.usage.prompt_tokens,
      outputTokens: payload.usage.completion_tokens,
      totalTokens: payload.usage.total_tokens
    } : null;
    return { content, usage };
  },
  parseStreamLine(line) {
    const trimmed = line.trim();
    if (!trimmed || !trimmed.startsWith("data:")) return null;
    const data = trimmed.slice(5).trim();
    if (!data) return null;
    if (data === "[DONE]") return { delta: "", done: true };
    try {
      const json = JSON.parse(data);
      const delta = _optionalChain([json, 'optionalAccess', _5 => _5.choices, 'optionalAccess', _6 => _6[0], 'optionalAccess', _7 => _7.delta, 'optionalAccess', _8 => _8.content]) || "";
      const usage = json.usage ? {
        inputTokens: json.usage.prompt_tokens,
        outputTokens: json.usage.completion_tokens,
        totalTokens: json.usage.total_tokens
      } : null;
      return { delta, done: false, usage };
    } catch (e) {
      return null;
    }
  },
  buildModelsRequest(endpoint) {
    const headers = {};
    if (endpoint.apiKey) headers.authorization = `Bearer ${endpoint.apiKey}`;
    return { url: `${trimBase(endpoint.baseUrl)}/models`, headers };
  },
  parseModelsResponse(json) {
    const payload = json;
    const rows = Array.isArray(json) ? json : Array.isArray(_optionalChain([payload, 'optionalAccess', _9 => _9.data])) ? payload.data : Array.isArray(_optionalChain([payload, 'optionalAccess', _10 => _10.models])) ? payload.models : [];
    const seen = /* @__PURE__ */ new Map();
    for (const row of rows) {
      const value = typeof row === "string" ? row : _optionalChain([row, 'optionalAccess', _11 => _11.id]) || _optionalChain([row, 'optionalAccess', _12 => _12.name]) || _optionalChain([row, 'optionalAccess', _13 => _13.model]);
      const id = String(value || "").trim();
      if (!id || seen.has(id)) continue;
      const label = _optionalChain([row, 'optionalAccess', _14 => _14.name]) || id;
      seen.set(id, { id, label });
    }
    return [...seen.values()].sort((a, b) => a.id.localeCompare(b.id));
  }
};

// src/adapters/anthropic.ts
var ANTHROPIC_VERSION = "2023-06-01";
var DEFAULT_MAX_TOKENS = 4096;
function trimBase2(baseUrl) {
  return String(baseUrl || "").trim().replace(/\/+$/, "");
}
function baseHeaders(endpoint) {
  const headers = {
    "content-type": "application/json",
    "anthropic-version": ANTHROPIC_VERSION
  };
  if (endpoint.apiKey) headers["x-api-key"] = endpoint.apiKey;
  return headers;
}
function splitSystem(messages) {
  const system = [];
  const out = [];
  for (const message of messages) {
    if (message.role === "system") {
      if (message.content) system.push(message.content);
      continue;
    }
    const role = message.role === "assistant" ? "assistant" : "user";
    const last = out[out.length - 1];
    if (last && last.role === role) last.content = `${last.content}

${message.content}`;
    else out.push({ role, content: message.content });
  }
  if (out.length === 0) out.push({ role: "user", content: "" });
  return { system: system.join("\n\n"), messages: out };
}
function mapUsage(usage) {
  const raw = usage;
  if (!raw) return null;
  const inputTokens = raw.input_tokens;
  const outputTokens = raw.output_tokens;
  if (inputTokens === void 0 && outputTokens === void 0) return null;
  return {
    inputTokens,
    outputTokens,
    totalTokens: inputTokens !== void 0 && outputTokens !== void 0 ? inputTokens + outputTokens : void 0
  };
}
var anthropicAdapter = {
  family: "anthropic",
  buildChatRequest(endpoint, request) {
    const { system, messages } = splitSystem(request.messages);
    const body = {
      model: request.model,
      max_tokens: request.maxTokens && request.maxTokens > 0 ? request.maxTokens : DEFAULT_MAX_TOKENS,
      messages
    };
    if (system) body.system = system;
    if (request.temperature !== void 0) body.temperature = request.temperature;
    return {
      url: `${trimBase2(endpoint.baseUrl)}/v1/messages`,
      headers: baseHeaders(endpoint),
      body
    };
  },
  parseChatResponse(json) {
    const payload = json;
    const content = Array.isArray(_optionalChain([payload, 'optionalAccess', _15 => _15.content])) ? payload.content.filter((block) => _optionalChain([block, 'optionalAccess', _16 => _16.type]) === "text").map((block) => block.text || "").join("") : "";
    if (!content) throw new Error("Anthropic response has no text content");
    return { content, usage: mapUsage(payload.usage) };
  },
  parseStreamLine(line) {
    const trimmed = line.trim();
    if (!trimmed || !trimmed.startsWith("data:")) return null;
    const data = trimmed.slice(5).trim();
    if (!data || data === "[DONE]") return data === "[DONE]" ? { delta: "", done: true } : null;
    try {
      const json = JSON.parse(data);
      if (json.type === "message_stop") return { delta: "", done: true };
      if (json.type === "content_block_delta") {
        return { delta: _optionalChain([json, 'access', _17 => _17.delta, 'optionalAccess', _18 => _18.text]) || "", done: false };
      }
      if (json.type === "message_delta" || json.type === "message_start") {
        return { delta: "", done: false, usage: mapUsage(json.usage) };
      }
      return null;
    } catch (e2) {
      return null;
    }
  },
  buildModelsRequest(endpoint) {
    return {
      url: `${trimBase2(endpoint.baseUrl)}/v1/models`,
      headers: baseHeaders(endpoint)
    };
  },
  parseModelsResponse(json) {
    const payload = json;
    const rows = Array.isArray(_optionalChain([payload, 'optionalAccess', _19 => _19.data])) ? payload.data : [];
    const seen = /* @__PURE__ */ new Map();
    for (const row of rows) {
      const id = String(_optionalChain([row, 'optionalAccess', _20 => _20.id]) || "").trim();
      if (!id || seen.has(id)) continue;
      seen.set(id, { id, label: String(_optionalChain([row, 'optionalAccess', _21 => _21.display_name]) || id) });
    }
    return [...seen.values()].sort((a, b) => a.id.localeCompare(b.id));
  }
};

// src/client.ts
var DEFAULT_TIMEOUT_MS = 6e4;
function isChromeLocal(endpoint) {
  const key = _chunkTKO5D7V3cjs.resolveProviderKey.call(void 0, endpoint.provider);
  return key === "chrome_local" || _optionalChain([_chunkTKO5D7V3cjs.providerInfo.call(void 0, endpoint.provider), 'optionalAccess', _22 => _22.family]) === "chrome-local";
}
function adapterFor(endpoint) {
  const family = String(endpoint.provider || "").trim().toLowerCase();
  return family === "anthropic" ? anthropicAdapter : openAICompatibleAdapter;
}
function assertEndpoint(endpoint, options) {
  if (isChromeLocal(endpoint)) {
    _optionalChain([options, 'access', _23 => _23.assertModeAllowed, 'optionalCall', _24 => _24("local")]);
    return;
  }
  if (!String(endpoint.baseUrl || "").trim()) {
    throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.no-base-url", `Provider "${endpoint.provider}" has no base URL`);
  }
  if (endpoint.mode === "local") _optionalChain([options, 'access', _25 => _25.assertModeAllowed, 'optionalCall', _26 => _26("local")]);
}
function assertCredentials(endpoint, allowKeyless) {
  if (endpoint.apiKey) return;
  if (isChromeLocal(endpoint)) return;
  if (_chunkQ3YHYSSQcjs.isLocalEndpoint.call(void 0, endpoint.baseUrl)) return;
  if (allowKeyless) return;
  throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.no-key", `Missing API key for provider "${endpoint.provider}"`);
}
function parseChatOrThrow(adapter, json) {
  try {
    return adapter.parseChatResponse(json);
  } catch (err) {
    throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.bad-shape", String(_optionalChain([err, 'optionalAccess', _27 => _27.message]) || "Malformed chat response"));
  }
}
var AIClient = class {
  
  
  
  
  
  
  constructor(options) {
    this.endpoint = options.endpoint;
    this.fetchImpl = options.fetchImpl || globalThis.fetch;
    this.timeoutMs = _nullishCoalesce(options.timeoutMs, () => ( DEFAULT_TIMEOUT_MS));
    this.allowKeyless = options.allowKeyless === true;
    this.assertModeAllowed = options.assertModeAllowed;
    this.localRunner = options.localRunner;
  }
  resolveChromeLocalRunner() {
    if (!this.localRunner) {
      throw new (0, _chunkQ3YHYSSQcjs.AIClientError)(
        "ai.local-mode-blocked",
        'Provider "chrome_local" runs in Chrome browser via @tuanmjnh/tm-chrome-ai (pass localRunner in AIClientOptions)'
      );
    }
    return this.localRunner;
  }
  async chat(request) {
    assertEndpoint(this.endpoint, { endpoint: this.endpoint, assertModeAllowed: this.assertModeAllowed });
    assertCredentials(this.endpoint, this.allowKeyless);
    if (isChromeLocal(this.endpoint)) {
      return await this.resolveChromeLocalRunner().chat(request);
    }
    const adapter = adapterFor(this.endpoint);
    if (!request.messages || request.messages.length === 0) {
      throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.bad-shape", "messages must be a non-empty array");
    }
    if (!request.model) {
      throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.no-model", `No model configured for provider "${this.endpoint.provider}"`);
    }
    const timeoutMs = _nullishCoalesce(request.timeoutMs, () => ( this.timeoutMs));
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const signal = request.signal ? AbortSignal.any([request.signal, controller.signal]) : controller.signal;
    const startedAt = Date.now();
    const built = adapter.buildChatRequest(this.endpoint, request);
    try {
      const res = await this.fetchImpl(built.url, {
        method: "POST",
        headers: built.headers,
        body: JSON.stringify(built.body),
        signal
      });
      const text = await res.text();
      if (res.status === 429) throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.rate-limited", "Provider rate limit (429)");
      if (res.status < 200 || res.status >= 300) {
        throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.http-error", extractMessage(text) || `HTTP ${res.status}`, { status: res.status });
      }
      let json = null;
      try {
        json = text ? JSON.parse(text) : null;
      } catch (e3) {
        throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.bad-shape", "Response is not valid JSON");
      }
      const parsed = parseChatOrThrow(adapter, json);
      return {
        content: parsed.content,
        model: request.model,
        provider: this.endpoint.provider,
        usage: parsed.usage,
        latencyMs: Date.now() - startedAt
      };
    } catch (err) {
      if (err instanceof _chunkQ3YHYSSQcjs.AIClientError) throw err;
      if (err && err.name === "AbortError") {
        throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.timeout", `Request timed out after ${timeoutMs}ms`);
      }
      throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.network", String(_optionalChain([err, 'optionalAccess', _28 => _28.message]) || err));
    } finally {
      clearTimeout(timer);
    }
  }
  async *stream(request) {
    assertEndpoint(this.endpoint, { endpoint: this.endpoint, assertModeAllowed: this.assertModeAllowed });
    assertCredentials(this.endpoint, this.allowKeyless);
    if (isChromeLocal(this.endpoint)) {
      yield* this.resolveChromeLocalRunner().stream(request);
      return;
    }
    const adapter = adapterFor(this.endpoint);
    if (!request.messages || request.messages.length === 0) {
      throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.bad-shape", "messages must be a non-empty array");
    }
    if (!request.model) {
      throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.no-model", `No model configured for provider "${this.endpoint.provider}"`);
    }
    const timeoutMs = _nullishCoalesce(request.timeoutMs, () => ( this.timeoutMs));
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const signal = request.signal ? AbortSignal.any([request.signal, controller.signal]) : controller.signal;
    const built = adapter.buildChatRequest(this.endpoint, {
      ...request,
      // Streaming is opt-in via the `stream` flag on the body.
      messages: request.messages
    });
    const body = { ...built.body, stream: true };
    try {
      const res = await this.fetchImpl(built.url, {
        method: "POST",
        headers: built.headers,
        body: JSON.stringify(body),
        signal
      });
      if (res.status === 429) throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.rate-limited", "Provider rate limit (429)");
      if (res.status < 200 || res.status >= 300) {
        const text = await res.text();
        throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.http-error", extractMessage(text) || `HTTP ${res.status}`, { status: res.status });
      }
      if (!res.body) throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.bad-shape", "Streaming response has no body");
      const decoder = new TextDecoder();
      let buffer = "";
      for await (const chunk of res.body) {
        buffer += decoder.decode(chunk, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";
        for (const line of lines) {
          const parsed = adapter.parseStreamLine(line);
          if (parsed) yield parsed;
        }
      }
      if (buffer.trim()) {
        const parsed = adapter.parseStreamLine(buffer);
        if (parsed) yield parsed;
      }
    } catch (err) {
      if (err instanceof _chunkQ3YHYSSQcjs.AIClientError) throw err;
      if (err && err.name === "AbortError") {
        throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.timeout", `Request timed out after ${timeoutMs}ms`);
      }
      throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.network", String(_optionalChain([err, 'optionalAccess', _29 => _29.message]) || err));
    } finally {
      clearTimeout(timer);
    }
  }
  async listModels() {
    assertEndpoint(this.endpoint, { endpoint: this.endpoint, assertModeAllowed: this.assertModeAllowed });
    assertCredentials(this.endpoint, this.allowKeyless);
    if (isChromeLocal(this.endpoint)) {
      const runner = this.resolveChromeLocalRunner();
      if (runner.listModels) return await runner.listModels();
      return {
        models: [{ id: "gemini-nano", label: "Gemini Nano (Chrome Built-in Local)" }],
        provider: "chrome_local",
        baseUrl: "chrome://ai",
        count: 1
      };
    }
    const adapter = adapterFor(this.endpoint);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    const built = adapter.buildModelsRequest(this.endpoint);
    try {
      const res = await this.fetchImpl(built.url, { method: "GET", headers: built.headers, signal: controller.signal });
      const text = await res.text();
      if (res.status === 429) throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.rate-limited", "Provider rate limit (429)");
      if (res.status < 200 || res.status >= 300) {
        throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.http-error", extractMessage(text) || `HTTP ${res.status}`, { status: res.status });
      }
      let json = null;
      try {
        json = text ? JSON.parse(text) : null;
      } catch (e4) {
        throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.bad-shape", "Model list response is not valid JSON");
      }
      const models = adapter.parseModelsResponse(json);
      if (models.length === 0) throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.bad-shape", "Model list response has no model ids");
      return {
        models,
        provider: this.endpoint.provider,
        baseUrl: this.endpoint.baseUrl,
        count: models.length
      };
    } catch (err) {
      if (err instanceof _chunkQ3YHYSSQcjs.AIClientError) throw err;
      if (err && err.name === "AbortError") {
        throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.timeout", `Model list timed out after ${this.timeoutMs}ms`);
      }
      throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.network", String(_optionalChain([err, 'optionalAccess', _30 => _30.message]) || err));
    } finally {
      clearTimeout(timer);
    }
  }
};
function extractMessage(text) {
  try {
    const json = JSON.parse(text);
    return String(_optionalChain([json, 'optionalAccess', _31 => _31.error, 'optionalAccess', _32 => _32.message]) || _optionalChain([json, 'optionalAccess', _33 => _33.message]) || "");
  } catch (e5) {
    return String(text || "").slice(0, 500);
  }
}
function createAIClient(options) {
  return new AIClient(options);
}

// src/config/connections.ts
function asString(value) {
  return typeof value === "string" ? value.trim() : "";
}
function normalizeBaseUrl(value) {
  return value.trim().replace(/\/+$/, "");
}
function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch (e6) {
    return false;
  }
}
function endpointHost(baseUrl) {
  try {
    return new URL(baseUrl).host;
  } catch (e7) {
    return "";
  }
}
function entryProviderKey(record, index, errors) {
  const explicitKey = asString(record.providerKey);
  if (explicitKey) {
    if (!_chunkTKO5D7V3cjs.providerInfo.call(void 0, explicitKey)) {
      errors.push(`entry ${index}: unknown providerKey "${explicitKey}"`);
      return null;
    }
    return _chunkTKO5D7V3cjs.resolveProviderKey.call(void 0, explicitKey);
  }
  const legacy = asString(record.provider) || "openai-compatible";
  const resolved = _chunkTKO5D7V3cjs.resolveProviderKey.call(void 0, legacy);
  if (!resolved) {
    errors.push(`entry ${index}: unknown provider "${legacy}"`);
    return null;
  }
  return resolved;
}
function parseAppConnections(raw) {
  const errors = [];
  if (raw === void 0 || raw === null || raw === "") return { connections: [], errors };
  let parsed = raw;
  if (typeof raw === "string") {
    const text = raw.trim();
    if (!text) return { connections: [], errors };
    try {
      parsed = JSON.parse(text);
    } catch (err) {
      return { connections: [], errors: [`AI_LOCAL_CONNECTIONS is not valid JSON: ${_optionalChain([err, 'optionalAccess', _34 => _34.message]) || "parse error"}`] };
    }
  }
  if (!Array.isArray(parsed)) {
    return { connections: [], errors: ["AI_LOCAL_CONNECTIONS must be a JSON array"] };
  }
  const seen = /* @__PURE__ */ new Set();
  const connections = [];
  parsed.forEach((entry, index) => {
    if (!entry || typeof entry !== "object") {
      errors.push(`entry ${index}: must be an object`);
      return;
    }
    const record = entry;
    const connectionId = asString(record.connectionId);
    const baseUrl = normalizeBaseUrl(asString(record.baseUrl));
    const apiKey = asString(record.apiKey) || void 0;
    const apiKeyEnv = asString(record.apiKeyEnv) || void 0;
    if (!connectionId) {
      errors.push(`entry ${index}: connectionId is required`);
      return;
    }
    if (!baseUrl) {
      errors.push(`entry ${index}: baseUrl is required`);
      return;
    }
    if (!isHttpUrl(baseUrl)) {
      errors.push(`entry ${index}: baseUrl must be an http(s) URL`);
      return;
    }
    if (apiKeyEnv && !/^AI_API_KEY(_[A-Z0-9_]+)?$/.test(apiKeyEnv)) {
      errors.push(`entry ${index}: apiKeyEnv must be AI_API_KEY or AI_API_KEY_<SUFFIX>`);
      return;
    }
    if (seen.has(connectionId)) {
      errors.push(`entry ${index}: duplicate connectionId "${connectionId}"`);
      return;
    }
    const providerKey = entryProviderKey(record, index, errors);
    if (!providerKey) return;
    const models = Array.isArray(record.models) ? record.models.map((model) => {
      if (typeof model === "string") return { modelId: model.trim() };
      if (model && typeof model === "object") {
        const item = model;
        return {
          modelId: asString(item.modelId) || asString(item.id),
          displayName: asString(item.displayName) || void 0
        };
      }
      return { modelId: "" };
    }).filter((model) => model.modelId) : [];
    seen.add(connectionId);
    connections.push({ connectionId, providerKey, baseUrl, apiKey, apiKeyEnv, models });
  });
  return { connections, errors };
}
function findAppConnection(connections, connectionId) {
  const id = asString(connectionId).replace(/^app:/, "");
  if (!id) return void 0;
  return connections.find((entry) => entry.connectionId === id);
}

// src/config/catalog.ts
var APP_ID_PREFIX = "app:";
function appCatalogId(connectionId) {
  const id = connectionId.trim();
  return id.startsWith(APP_ID_PREFIX) ? id : `${APP_ID_PREFIX}${id}`;
}
function stripAppCatalogId(connectionId) {
  return connectionId.trim().replace(/^app:/, "");
}
function toAppCatalogConnection(entry, options) {
  const info = _chunkTKO5D7V3cjs.providerInfo.call(void 0, entry.providerKey);
  return {
    connectionId: entry.connectionId,
    provider: entry.providerKey,
    name: options.name || endpointHost(entry.baseUrl) || _optionalChain([info, 'optionalAccess', _35 => _35.name]) || entry.providerKey,
    adapterType: _nullishCoalesce(_optionalChain([info, 'optionalAccess', _36 => _36.family]), () => ( "openai-compatible")),
    hasKey: options.hasKey,
    model: _nullishCoalesce(_optionalChain([entry, 'access', _37 => _37.models, 'access', _38 => _38[0], 'optionalAccess', _39 => _39.modelId]), () => ( null)),
    models: entry.models.map((model) => ({ ...model }))
  };
}
function shadowKey(providerKey, modelId) {
  return `${providerKey}\0${modelId}`;
}
function mergeCatalog(hub, app) {
  const appRows = app.map((connection) => {
    const providerKey = _chunkTKO5D7V3cjs.catalogProviderKey.call(void 0, connection.provider);
    return {
      ...connection,
      connectionId: appCatalogId(connection.connectionId),
      provider: providerKey,
      providerKey,
      providerName: _chunkTKO5D7V3cjs.providerDisplayName.call(void 0, providerKey),
      source: "app",
      models: connection.models.map((model) => ({ ...model, shadowed: false }))
    };
  });
  const shadowed = new Set(
    appRows.flatMap((connection) => connection.models.map((model) => shadowKey(connection.providerKey, model.modelId)))
  );
  const hubRows = hub.map((connection) => {
    const providerKey = _chunkTKO5D7V3cjs.catalogProviderKey.call(void 0, connection.provider);
    const info = _chunkTKO5D7V3cjs.providerInfo.call(void 0, providerKey);
    return {
      ...connection,
      provider: providerKey,
      providerKey,
      providerName: _chunkTKO5D7V3cjs.providerDisplayName.call(void 0, providerKey),
      adapterType: connection.adapterType || _optionalChain([info, 'optionalAccess', _40 => _40.family]) || "openai-compatible",
      source: "hub",
      models: connection.models.map((model) => ({
        ...model,
        shadowed: shadowed.has(shadowKey(providerKey, model.modelId))
      }))
    };
  });
  return [...appRows, ...hubRows];
}
function selectableModels(connection) {
  return connection.models.filter((model) => !model.shadowed);
}

// src/config/secretBox.ts
var B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
var KEY_BYTES = 32;
var IV_BYTES = 12;
function cryptoApi() {
  const api = globalThis.crypto;
  if (!_optionalChain([api, 'optionalAccess', _41 => _41.subtle])) {
    throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.no-crypto", "WebCrypto is unavailable in this runtime");
  }
  return api;
}
function toBase64(bytes) {
  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = _nullishCoalesce(bytes[i], () => ( 0));
    const b1 = bytes[i + 1];
    const b2 = bytes[i + 2];
    out += B64[b0 >> 2];
    out += B64[(b0 & 3) << 4 | (_nullishCoalesce(b1, () => ( 0))) >> 4];
    out += b1 === void 0 ? "=" : B64[(b1 & 15) << 2 | (_nullishCoalesce(b2, () => ( 0))) >> 6];
    out += b2 === void 0 ? "=" : B64[b2 & 63];
  }
  return out;
}
function fromBase64(value) {
  const clean = String(value || "").replace(/=+$/, "");
  const out = [];
  let buffer = 0;
  let bits = 0;
  for (const ch of clean) {
    const index = B64.indexOf(ch);
    if (index < 0) throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.bad-shape", "Invalid base64 payload");
    buffer = buffer << 6 | index;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out.push(buffer >> bits & 255);
    }
  }
  return Uint8Array.from(out);
}
function hexToBytes(value) {
  const out = new Uint8Array(value.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = Number.parseInt(value.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}
function generateMasterKey() {
  return toBase64(cryptoApi().getRandomValues(new Uint8Array(KEY_BYTES)));
}
function decodeKeyBytes(value) {
  if (/^[0-9a-fA-F]{64}$/.test(value)) return hexToBytes(value);
  try {
    return fromBase64(value);
  } catch (e8) {
    return new Uint8Array(0);
  }
}
function decodeMasterKey(secret) {
  const value = String(secret || "").trim();
  const bytes = decodeKeyBytes(value);
  if (bytes.length !== KEY_BYTES) {
    throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.bad-master-key", `AI_CONFIG_SECRET must decode to ${KEY_BYTES} bytes (got ${bytes.length})`);
  }
  return bytes;
}
async function importAesKey(masterKey) {
  const bytes = typeof masterKey === "string" ? decodeMasterKey(masterKey) : masterKey;
  return cryptoApi().subtle.importKey("raw", bytes, "AES-GCM", false, ["encrypt", "decrypt"]);
}
async function sealSecret(masterKey, plain) {
  const api = cryptoApi();
  const key = await importAesKey(masterKey);
  const iv = api.getRandomValues(new Uint8Array(IV_BYTES));
  const cipher = await api.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    new TextEncoder().encode(String(plain))
  );
  return `v1.${toBase64(iv)}.${toBase64(new Uint8Array(cipher))}`;
}
async function openSecret(masterKey, sealed) {
  const parts = String(sealed || "").split(".");
  if (parts.length !== 3 || parts[0] !== "v1") {
    throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.bad-shape", "Stored secret is not v1 ciphertext");
  }
  try {
    const key = await importAesKey(masterKey);
    const plain = await cryptoApi().subtle.decrypt(
      { name: "AES-GCM", iv: fromBase64(parts[1]) },
      key,
      fromBase64(parts[2])
    );
    return new TextDecoder().decode(plain);
  } catch (err) {
    if (err instanceof _chunkQ3YHYSSQcjs.AIClientError) throw err;
    throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.bad-shape", "The configured master key cannot decrypt this value");
  }
}

// src/config/stored.ts
var CONNECTION_ID_RE = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
function cleanModels(input) {
  const seen = /* @__PURE__ */ new Set();
  const models = [];
  for (const model of _nullishCoalesce(input, () => ( []))) {
    const modelId = String(_nullishCoalesce(_optionalChain([model, 'optionalAccess', _42 => _42.modelId]), () => ( ""))).trim();
    if (!modelId || seen.has(modelId)) continue;
    seen.add(modelId);
    const displayName = typeof model.displayName === "string" ? model.displayName.trim() : "";
    models.push({
      modelId,
      ...displayName ? { displayName } : {},
      enabled: model.enabled !== false,
      ...model.isPrimary ? { isPrimary: true } : {},
      ...typeof model.discoveredAt === "string" && model.discoveredAt ? { discoveredAt: model.discoveredAt } : {}
    });
  }
  return models;
}
function normalizeStoredConnection(input, ownerId) {
  const connectionId = String(_nullishCoalesce(input.connectionId, () => ( ""))).trim();
  if (!CONNECTION_ID_RE.test(connectionId)) {
    throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.bad-shape", "connectionId must match [A-Za-z0-9][A-Za-z0-9._:-]{0,127}");
  }
  const providerKey = _nullishCoalesce(_chunkTKO5D7V3cjs.resolveProviderKey.call(void 0, input.providerKey), () => ( "custom"));
  const apiKeyEnv = String(_nullishCoalesce(input.apiKeyEnv, () => ( ""))).trim();
  return {
    ownerId,
    connectionId,
    providerKey,
    baseUrl: normalizeBaseUrl(String(_nullishCoalesce(input.baseUrl, () => ( "")))),
    apiKeyCipher: String(_nullishCoalesce(input.apiKeyCipher, () => ( ""))).trim(),
    ...apiKeyEnv ? { apiKeyEnv } : {},
    enabled: input.enabled !== false,
    models: cleanModels(input.models)
  };
}
function storedToAppConnection(record, options = {}) {
  const models = record.models.filter((model) => options.includeDisabledModels || model.enabled).map((model) => ({
    modelId: model.modelId,
    ...model.displayName ? { displayName: model.displayName } : {}
  }));
  return {
    connectionId: record.connectionId,
    providerKey: record.providerKey,
    baseUrl: record.baseUrl,
    ...options.apiKey ? { apiKey: options.apiKey } : {},
    ...record.apiKeyEnv ? { apiKeyEnv: record.apiKeyEnv } : {},
    models
  };
}

// src/config/stores/storeError.ts
function storeFailure(operation, error) {
  const message = error && typeof error === "object" && "message" in error ? String(error.message) : String(error);
  return new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.store-failed", `AI config store ${operation} failed: ${message}`);
}
async function guardStore(operation, run) {
  try {
    return await run();
  } catch (error) {
    if (error instanceof _chunkQ3YHYSSQcjs.AIClientError) throw error;
    throw storeFailure(operation, error);
  }
}

// src/config/stores/mongo.ts
var DEFAULT_COLLECTION = "ai_connections";
function createMongoAIConfigStore(db, ownerId, options = {}) {
  const collection = db.collection(options.collectionName || DEFAULT_COLLECTION);
  let schemaReady = null;
  function ensureSchema() {
    if (!schemaReady) {
      schemaReady = guardStore(
        "ensure index",
        () => collection.createIndex({ ownerId: 1, connectionId: 1 }, { unique: true })
      );
    }
    return schemaReady;
  }
  async function findOne(connectionId) {
    return guardStore("read", async () => {
      await ensureSchema();
      const doc = await collection.findOne({ ownerId, connectionId });
      return doc || null;
    });
  }
  return {
    async ensureSchema() {
      await ensureSchema();
    },
    async listConnections() {
      return guardStore("list", async () => {
        await ensureSchema();
        const docs = await collection.find({ ownerId }).toArray();
        return docs.sort((a, b) => a.connectionId.localeCompare(b.connectionId));
      });
    },
    async upsertConnection(input) {
      const record = normalizeStoredConnection(input, ownerId);
      return guardStore("upsert", async () => {
        await ensureSchema();
        const now = (/* @__PURE__ */ new Date()).toISOString();
        const existing = await findOne(record.connectionId);
        const stored = {
          ...record,
          createdAt: _optionalChain([existing, 'optionalAccess', _43 => _43.createdAt]) || now,
          updatedAt: now
        };
        await collection.updateOne(
          { ownerId, connectionId: record.connectionId },
          { $set: stored },
          { upsert: true }
        );
        return stored;
      });
    },
    async removeConnection(connectionId) {
      await guardStore("delete", async () => {
        await ensureSchema();
        await collection.deleteOne({ ownerId, connectionId });
      });
    },
    async replaceModels(connectionId, models) {
      const existing = await findOne(connectionId);
      const record = normalizeStoredConnection({
        ..._nullishCoalesce(existing, () => ( { connectionId, providerKey: "custom", baseUrl: "", apiKeyCipher: "", enabled: true })),
        models
      }, ownerId);
      await guardStore("replace models", async () => {
        await ensureSchema();
        await collection.updateOne(
          { ownerId, connectionId },
          { $set: { models: record.models, updatedAt: (/* @__PURE__ */ new Date()).toISOString() } }
        );
      });
    }
  };
}

// src/config/stores/localStorage.ts
var DEFAULT_PREFIX = "tm.ai.config.v1";
function createLocalStorageAIConfigStore(storage, ownerId, options = {}) {
  const key = `${options.keyPrefix || DEFAULT_PREFIX}.${ownerId}`;
  function read() {
    let raw = null;
    try {
      raw = storage.getItem(key);
    } catch (error) {
      throw storeFailure("read", error);
    }
    try {
      const parsed = JSON.parse(raw || "[]");
      return Array.isArray(parsed) ? parsed.filter((entry) => entry && typeof entry.connectionId === "string") : [];
    } catch (e9) {
      return [];
    }
  }
  function write(records, operation) {
    try {
      storage.setItem(key, JSON.stringify(records));
    } catch (error) {
      throw storeFailure(operation, error);
    }
  }
  return {
    async listConnections() {
      return read();
    },
    async upsertConnection(input) {
      const record = normalizeStoredConnection(input, ownerId);
      const records = read();
      const index = records.findIndex((entry) => entry.connectionId === record.connectionId);
      const now = (/* @__PURE__ */ new Date()).toISOString();
      const next = {
        ...record,
        createdAt: index >= 0 ? records[index].createdAt || now : now,
        updatedAt: now
      };
      if (index >= 0) records[index] = next;
      else records.push(next);
      write(records, "upsert");
      return next;
    },
    async removeConnection(connectionId) {
      write(read().filter((entry) => entry.connectionId !== connectionId), "delete");
    },
    async replaceModels(connectionId, models) {
      const records = read();
      const index = records.findIndex((entry) => entry.connectionId === connectionId);
      if (index < 0) return;
      const record = normalizeStoredConnection({ ...records[index], models }, ownerId);
      records[index] = { ...record, updatedAt: (/* @__PURE__ */ new Date()).toISOString() };
      write(records, "replace models");
    }
  };
}

// src/config/stores/supabase.ts
var SUPABASE_AI_CONNECTIONS_SQL = `create table if not exists public.ai_connections (
  owner_id text not null,
  connection_id text not null,
  provider_key text not null,
  base_url text not null default '',
  api_key_cipher text not null default '',
  api_key_env text,
  enabled boolean not null default true,
  models jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (owner_id, connection_id)
);
-- Runs with the service-role key only. Enable RLS without policies so the
-- anon/authenticated keys can never read ciphertext directly.`;
var DEFAULT_TABLE = "ai_connections";
var DEFAULT_SCOPE = "owner_id";
function defaultToRow(record) {
  return {
    owner_id: record.ownerId,
    connection_id: record.connectionId,
    provider_key: record.providerKey,
    base_url: record.baseUrl,
    api_key_cipher: record.apiKeyCipher,
    api_key_env: _nullishCoalesce(record.apiKeyEnv, () => ( null)),
    enabled: record.enabled,
    models: record.models,
    created_at: _nullishCoalesce(record.createdAt, () => ( (/* @__PURE__ */ new Date()).toISOString())),
    updated_at: _nullishCoalesce(record.updatedAt, () => ( (/* @__PURE__ */ new Date()).toISOString()))
  };
}
function defaultFromRow(row) {
  const models = Array.isArray(row.models) ? row.models : [];
  return {
    ownerId: String(_nullishCoalesce(row.owner_id, () => ( ""))),
    connectionId: String(_nullishCoalesce(row.connection_id, () => ( ""))),
    providerKey: String(_nullishCoalesce(row.provider_key, () => ( "custom"))),
    baseUrl: String(_nullishCoalesce(row.base_url, () => ( ""))),
    apiKeyCipher: String(_nullishCoalesce(row.api_key_cipher, () => ( ""))),
    ...row.api_key_env ? { apiKeyEnv: String(row.api_key_env) } : {},
    enabled: row.enabled !== false,
    models,
    ...row.created_at ? { createdAt: String(row.created_at) } : {},
    ...row.updated_at ? { updatedAt: String(row.updated_at) } : {}
  };
}
function createSupabaseAIConfigStore(client, ownerId, options = {}) {
  const table = options.table || DEFAULT_TABLE;
  const scope = options.scopeColumn || DEFAULT_SCOPE;
  const toRow = options.toRow || defaultToRow;
  const fromRow = options.fromRow || defaultFromRow;
  function fail(error, operation) {
    throw storeFailure(operation, error);
  }
  async function findOne(connectionId) {
    return guardStore("read", async () => {
      const { data, error } = await client.from(table).select("*").eq(scope, ownerId).eq("connection_id", connectionId).maybeSingle();
      if (error) fail(error, "read");
      return data ? fromRow(data) : null;
    });
  }
  return {
    async listConnections() {
      return guardStore("list", async () => {
        const { data, error } = await client.from(table).select("*").eq(scope, ownerId).order("connection_id");
        if (error) fail(error, "list");
        return (data || []).map((row) => fromRow(row));
      });
    },
    async upsertConnection(input) {
      const record = normalizeStoredConnection(input, ownerId);
      const now = (/* @__PURE__ */ new Date()).toISOString();
      const existing = await findOne(record.connectionId);
      const stored = {
        ...record,
        createdAt: _optionalChain([existing, 'optionalAccess', _44 => _44.createdAt]) || now,
        updatedAt: now
      };
      return guardStore("upsert", async () => {
        const { error } = await client.from(table).upsert(toRow(stored), {
          onConflict: `${scope},connection_id`
        });
        if (error) fail(error, "upsert");
        return stored;
      });
    },
    async removeConnection(connectionId) {
      await guardStore("delete", async () => {
        const { error } = await client.from(table).delete().eq(scope, ownerId).eq("connection_id", connectionId);
        if (error) fail(error, "delete");
      });
    },
    async replaceModels(connectionId, models) {
      const existing = await findOne(connectionId);
      if (!existing) return;
      const record = normalizeStoredConnection({ ...existing, models }, ownerId);
      await guardStore("replace models", async () => {
        const { error } = await client.from(table).update({
          models: record.models,
          updated_at: (/* @__PURE__ */ new Date()).toISOString()
        }).eq(scope, ownerId).eq("connection_id", connectionId);
        if (error) fail(error, "replace models");
      });
    }
  };
}

// src/remote.ts
function isPrivateIpOrLoopback(hostname) {
  const h = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (h === "localhost" || h === "::1" || h === "0.0.0.0" || h.endsWith(".local")) return true;
  if (h.startsWith("fe80:") || h.startsWith("fc") || h.startsWith("fd")) return true;
  const ipv4 = h.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!ipv4) return false;
  const [a, b] = [Number(ipv4[1]), Number(ipv4[2])];
  if (a === 10 || a === 127 || a === 0) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  return false;
}
function assertSafeRemoteAiEndpoint(baseUrl, options = {}) {
  let parsed;
  try {
    parsed = new URL(baseUrl);
  } catch (e10) {
    throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.no-base-url", "Invalid AI endpoint base URL");
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.bad-shape", `Unsupported AI endpoint protocol "${parsed.protocol}"`);
  }
  const allowPrivate = options.allowPrivate === true || options.trustClass === "local" || options.trustClass === "private";
  if (!allowPrivate && (isPrivateIpOrLoopback(parsed.hostname) || _chunkQ3YHYSSQcjs.isLocalEndpoint.call(void 0, baseUrl))) {
    throw new (0, _chunkQ3YHYSSQcjs.AIClientError)(
      "ai.local-mode-blocked",
      `Blocked private or loopback AI endpoint "${parsed.hostname}" for public/managed trustClass`
    );
  }
  return parsed;
}
function buildRemoteEndpointHeaders(options) {
  const headers = {
    "content-type": "application/json",
    ..._nullishCoalesce(options.extraHeaders, () => ( {}))
  };
  if (options.apiKey) headers.authorization = `Bearer ${options.apiKey}`;
  if (options.gatewayToken) headers["x-gateway-token"] = options.gatewayToken;
  if (options.accessClientId) headers["CF-Access-Client-Id"] = options.accessClientId;
  if (options.accessClientSecret) headers["CF-Access-Client-Secret"] = options.accessClientSecret;
  return headers;
}

// src/management/discovery.ts
async function discoverAllModels(options) {
  const maxPages = _nullishCoalesce(options.maxPages, () => ( 20));
  const maxModels = _nullishCoalesce(options.maxModels, () => ( 5e3));
  const seenCursors = /* @__PURE__ */ new Set();
  const discoveredById = /* @__PURE__ */ new Map();
  let cursor;
  let pageCount = 0;
  let truncated = false;
  while (pageCount < maxPages) {
    if (_optionalChain([options, 'access', _45 => _45.signal, 'optionalAccess', _46 => _46.aborted])) {
      throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.aborted", "Model discovery was aborted");
    }
    pageCount += 1;
    const page = await options.fetchPage(cursor, options.signal);
    for (const item of page.models) {
      const id = String(item.id || "").trim();
      if (!id) continue;
      if (!discoveredById.has(id)) {
        discoveredById.set(id, item);
      }
      if (discoveredById.size >= maxModels) {
        truncated = true;
        break;
      }
    }
    if (truncated) break;
    if (!page.nextCursor) break;
    if (seenCursors.has(page.nextCursor)) {
      truncated = true;
      break;
    }
    seenCursors.add(page.nextCursor);
    cursor = page.nextCursor;
  }
  if (pageCount >= maxPages && cursor) {
    truncated = true;
  }
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const existingMap = /* @__PURE__ */ new Map();
  for (const m of options.existingModels) {
    existingMap.set(m.id, m);
  }
  let inserted = 0;
  let updated = 0;
  let unchanged = 0;
  let skipped = 0;
  for (const [id, item] of discoveredById.entries()) {
    const prev = existingMap.get(id);
    if (!prev) {
      inserted += 1;
      existingMap.set(id, {
        id,
        providerId: options.providerId,
        connectionId: options.connectionId,
        name: _nullishCoalesce(item.name, () => ( id)),
        displayName: _nullishCoalesce(_nullishCoalesce(item.displayName, () => ( item.name)), () => ( id)),
        family: item.family,
        capabilities: _nullishCoalesce(item.capabilities, () => ( {})),
        limits: item.limits,
        provenance: "provider-reported",
        enabled: true,
        lastVerifiedAt: now
      });
      continue;
    }
    if (prev.provenance === "manual") {
      skipped += 1;
      continue;
    }
    const nextDisplay = _nullishCoalesce(_nullishCoalesce(_nullishCoalesce(item.displayName, () => ( item.name)), () => ( prev.displayName)), () => ( prev.name));
    const changed = prev.displayName !== nextDisplay || prev.family !== item.family;
    if (changed) {
      updated += 1;
      existingMap.set(id, {
        ...prev,
        displayName: nextDisplay,
        family: _nullishCoalesce(item.family, () => ( prev.family)),
        limits: _nullishCoalesce(item.limits, () => ( prev.limits)),
        lastVerifiedAt: now
      });
    } else {
      unchanged += 1;
      existingMap.set(id, { ...prev, lastVerifiedAt: now });
    }
  }
  return {
    summary: {
      connectionId: options.connectionId,
      providerId: options.providerId,
      discovered: discoveredById.size,
      inserted,
      updated,
      unchanged,
      skipped,
      failed: 0,
      truncated,
      syncedAt: now
    },
    mergedModels: Array.from(existingMap.values())
  };
}

// src/management/memoryService.ts
function toDefinitionView(info, supportsUsage) {
  return {
    id: info.key,
    name: info.name,
    family: info.family,
    icon: info.icon,
    defaultBaseUrl: info.defaultBaseUrl,
    keyless: info.keyless,
    docsUrl: info.docsUrl,
    supportsUsage,
    supportsDiscovery: true,
    isCustom: info.key === "custom" || info.key === "custom_openai",
    category: info.category,
    vendor: info.vendor,
    aliases: info.aliases,
    envHint: info.envHint,
    capabilities: info.capabilities,
    description: info.description,
    maturity: info.maturity,
    featured: info.featured,
    isLocal: info.isLocal
  };
}
function toPublicConnection(conn) {
  const { apiKey: _k, secretRef: _r, customHeaders: _h, ...view } = conn;
  return view;
}
function createInMemoryAIManagementService(options = {}) {
  const fetchImpl = _nullishCoalesce(options.fetchImpl, () => ( globalThis.fetch));
  const usageProviders = _nullishCoalesce(options.usageProviders, () => ( {}));
  const unsupportedUsage = _chunkTKO5D7V3cjs.createUnsupportedUsageProvider.call(void 0, );
  const definitions = /* @__PURE__ */ new Map();
  for (const p of _chunkTKO5D7V3cjs.AI_PROVIDERS) {
    definitions.set(p.key, toDefinitionView(p, Boolean(usageProviders[p.key])));
  }
  for (const custom of _nullishCoalesce(options.customDefinitions, () => ( []))) {
    definitions.set(custom.id, custom);
  }
  const connections = /* @__PURE__ */ new Map();
  const modelsByConnection = /* @__PURE__ */ new Map();
  let seq = 0;
  function getConnOrThrow(id) {
    const conn = connections.get(id);
    if (!conn) throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.bad-shape", `Connection "${id}" not found`, { status: 404 });
    return conn;
  }
  return {
    async listConnectedProviders(_scope) {
      const grouped = /* @__PURE__ */ new Map();
      for (const conn of connections.values()) {
        const list = _nullishCoalesce(grouped.get(conn.providerId), () => ( []));
        list.push(toPublicConnection(conn));
        grouped.set(conn.providerId, list);
      }
      const out = [];
      for (const [providerId, conns] of grouped.entries()) {
        const def = definitions.get(providerId);
        if (!def || conns.length === 0) continue;
        out.push({ provider: def, connections: conns });
      }
      return out;
    },
    async listConnectableProviders(_scope, query) {
      const q = String(query || "").trim().toLowerCase();
      return Array.from(definitions.values()).filter((def) => {
        if (!q) return true;
        return def.name.toLowerCase().includes(q) || def.id.toLowerCase().includes(q) || (_nullishCoalesce(def.vendor, () => ( ""))).toLowerCase().includes(q) || (_nullishCoalesce(def.category, () => ( ""))).toLowerCase().includes(q) || (_nullishCoalesce(def.description, () => ( ""))).toLowerCase().includes(q) || (_nullishCoalesce(def.aliases, () => ( []))).some((a) => a.toLowerCase().includes(q)) || (_nullishCoalesce(def.capabilities, () => ( []))).some((c) => c.toLowerCase().includes(q));
      });
    },
    async createConnection(input) {
      const def = _nullishCoalesce(definitions.get(input.providerId), () => ( (_chunkTKO5D7V3cjs.providerInfo.call(void 0, input.providerId) ? toDefinitionView(_chunkTKO5D7V3cjs.providerInfo.call(void 0, input.providerId), false) : void 0)));
      if (!def) {
        throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.bad-shape", `Unknown provider "${input.providerId}"`);
      }
      const isChromeLocal2 = def.family === "chrome-local";
      const baseUrl = isChromeLocal2 ? "chrome://ai" : (_nullishCoalesce(_nullishCoalesce(input.baseUrl, () => ( def.defaultBaseUrl)), () => ( ""))).trim().replace(/\/+$/, "");
      if (!baseUrl) {
        throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.no-base-url", `Base URL is required for provider "${input.providerId}"`);
      }
      const trustClass = isChromeLocal2 ? "local" : _nullishCoalesce(input.trustClass, () => ( (_chunkQ3YHYSSQcjs.isLocalEndpoint.call(void 0, baseUrl) ? "local" : "public")));
      if (!isChromeLocal2) {
        assertSafeRemoteAiEndpoint(baseUrl, { trustClass, allowPrivate: options.allowPrivateEndpoints });
      }
      const now = (/* @__PURE__ */ new Date()).toISOString();
      const id = `conn-${++seq}`;
      const conn = {
        id,
        providerId: def.id,
        name: input.name.trim() || def.name,
        mode: _nullishCoalesce(input.mode, () => ( (trustClass === "local" ? "local" : "app"))),
        trustClass,
        baseUrl,
        enabled: _nullishCoalesce(input.enabled, () => ( true)),
        hasSecret: Boolean(input.apiKey || input.secretRef),
        defaultModelId: _nullishCoalesce(input.defaultModelId, () => ( null)),
        healthStatus: "untested",
        createdAt: now,
        updatedAt: now,
        apiKey: input.apiKey,
        secretRef: input.secretRef,
        customHeaders: input.customHeaders
      };
      connections.set(id, conn);
      modelsByConnection.set(id, []);
      return toPublicConnection(conn);
    },
    async updateConnection(id, patch) {
      const conn = getConnOrThrow(id);
      const nextUrl = patch.baseUrl ? patch.baseUrl.trim().replace(/\/+$/, "") : conn.baseUrl;
      const nextTrust = _nullishCoalesce(patch.trustClass, () => ( conn.trustClass));
      if (patch.baseUrl) {
        assertSafeRemoteAiEndpoint(nextUrl, { trustClass: nextTrust, allowPrivate: options.allowPrivateEndpoints });
      }
      conn.name = patch.name !== void 0 ? patch.name.trim() : conn.name;
      conn.baseUrl = nextUrl;
      conn.trustClass = nextTrust;
      if (patch.enabled !== void 0) conn.enabled = patch.enabled;
      if (patch.apiKey !== void 0) {
        conn.apiKey = patch.apiKey || void 0;
        conn.hasSecret = Boolean(conn.apiKey || conn.secretRef);
      }
      if (patch.secretRef !== void 0) {
        conn.secretRef = patch.secretRef || void 0;
        conn.hasSecret = Boolean(conn.apiKey || conn.secretRef);
      }
      if (patch.customHeaders !== void 0) conn.customHeaders = patch.customHeaders;
      conn.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
      return toPublicConnection(conn);
    },
    async testConnection(id, opts) {
      const conn = getConnOrThrow(id);
      const started = Date.now();
      const testedAt = (/* @__PURE__ */ new Date()).toISOString();
      const def = definitions.get(conn.providerId);
      if (_optionalChain([def, 'optionalAccess', _47 => _47.family]) === "chrome-local") {
        const lm = globalThis.LanguageModel;
        if (!lm || typeof lm.availability !== "function") {
          const latencyMs2 = Date.now() - started;
          conn.healthStatus = "offline";
          conn.lastTestedAt = testedAt;
          conn.latencyMs = latencyMs2;
          conn.lastError = "LanguageModel API unavailable in current runtime";
          return { connectionId: id, status: "offline", ok: false, testedAt, latencyMs: latencyMs2, message: conn.lastError };
        }
        const avail = await lm.availability().catch(() => "unavailable");
        const latencyMs = Date.now() - started;
        const ok = avail === "available";
        conn.healthStatus = ok ? "connected" : avail === "unavailable" ? "offline" : "degraded";
        conn.lastTestedAt = testedAt;
        conn.latencyMs = latencyMs;
        conn.lastError = ok ? void 0 : `Gemini Nano status: ${avail}`;
        return {
          connectionId: id,
          status: conn.healthStatus,
          ok,
          testedAt,
          latencyMs,
          ...conn.lastError ? { message: conn.lastError } : {}
        };
      }
      const adapter = _optionalChain([def, 'optionalAccess', _48 => _48.family]) === "anthropic" ? anthropicAdapter : openAICompatibleAdapter;
      const built = adapter.buildModelsRequest({
        provider: conn.providerId,
        baseUrl: conn.baseUrl,
        apiKey: conn.apiKey,
        mode: conn.mode
      });
      const headers = {
        ...built.headers,
        ...buildRemoteEndpointHeaders({ extraHeaders: conn.customHeaders })
      };
      try {
        const res = await fetchImpl(built.url, { method: "GET", headers, signal: _optionalChain([opts, 'optionalAccess', _49 => _49.signal]) });
        const latencyMs = Date.now() - started;
        if (res.status === 401 || res.status === 403) {
          conn.healthStatus = "auth_failed";
          conn.lastTestedAt = testedAt;
          conn.latencyMs = latencyMs;
          conn.lastError = `Authentication failed (${res.status})`;
          return { connectionId: id, status: "auth_failed", ok: false, testedAt, latencyMs, message: conn.lastError };
        }
        if (res.status === 429) {
          conn.healthStatus = "rate_limited";
          conn.lastTestedAt = testedAt;
          conn.latencyMs = latencyMs;
          conn.lastError = "Rate limited (429)";
          return { connectionId: id, status: "rate_limited", ok: false, testedAt, latencyMs, message: conn.lastError };
        }
        if (!res.ok) {
          conn.healthStatus = "degraded";
          conn.lastTestedAt = testedAt;
          conn.latencyMs = latencyMs;
          conn.lastError = `HTTP ${res.status}`;
          return { connectionId: id, status: "degraded", ok: false, testedAt, latencyMs, message: conn.lastError };
        }
        conn.healthStatus = "connected";
        conn.lastTestedAt = testedAt;
        conn.latencyMs = latencyMs;
        conn.lastError = void 0;
        return { connectionId: id, status: "connected", ok: true, testedAt, latencyMs };
      } catch (err) {
        const latencyMs = Date.now() - started;
        conn.healthStatus = "offline";
        conn.lastTestedAt = testedAt;
        conn.latencyMs = latencyMs;
        conn.lastError = String(_optionalChain([err, 'optionalAccess', _50 => _50.message]) || "Connection failed");
        return { connectionId: id, status: "offline", ok: false, testedAt, latencyMs, message: conn.lastError };
      }
    },
    async discoverModels(id, opts) {
      const conn = getConnOrThrow(id);
      const def = definitions.get(conn.providerId);
      if (_optionalChain([def, 'optionalAccess', _51 => _51.family]) === "chrome-local") {
        const now = (/* @__PURE__ */ new Date()).toISOString();
        const existing2 = _nullishCoalesce(modelsByConnection.get(id), () => ( []));
        const already = existing2.find((m) => m.id === "gemini-nano");
        const model = _nullishCoalesce(already, () => ( {
          id: "gemini-nano",
          providerId: conn.providerId,
          connectionId: id,
          name: "gemini-nano",
          displayName: "Gemini Nano (Chrome Built-in Local)",
          capabilities: { chat: true, streaming: true },
          provenance: "provider-reported",
          enabled: true,
          isDefault: conn.defaultModelId === "gemini-nano",
          lastVerifiedAt: now
        }));
        if (!already) {
          modelsByConnection.set(id, [...existing2, model]);
        }
        return {
          connectionId: id,
          providerId: conn.providerId,
          discovered: 1,
          inserted: already ? 0 : 1,
          updated: 0,
          unchanged: already ? 1 : 0,
          skipped: 0,
          failed: 0,
          truncated: false,
          syncedAt: now
        };
      }
      const adapter = _optionalChain([def, 'optionalAccess', _52 => _52.family]) === "anthropic" ? anthropicAdapter : openAICompatibleAdapter;
      const existing = _nullishCoalesce(modelsByConnection.get(id), () => ( []));
      const outcome = await discoverAllModels({
        connectionId: id,
        providerId: conn.providerId,
        existingModels: existing,
        signal: _optionalChain([opts, 'optionalAccess', _53 => _53.signal]),
        fetchPage: async (cursor, signal) => {
          const built = adapter.buildModelsRequest({
            provider: conn.providerId,
            baseUrl: conn.baseUrl,
            apiKey: conn.apiKey,
            mode: conn.mode
          });
          const url = new URL(built.url);
          if (cursor) url.searchParams.set("after_id", cursor);
          const res = await fetchImpl(url.toString(), {
            method: "GET",
            headers: { ...built.headers, ..._nullishCoalesce(conn.customHeaders, () => ( {})) },
            signal
          });
          if (!res.ok) {
            throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.http-error", `Discovery failed with HTTP ${res.status}`, { status: res.status });
          }
          const json = await res.json();
          const parsed = adapter.parseModelsResponse(json);
          const nextCursor = typeof json.last_id === "string" && json.has_more === true ? json.last_id : typeof json.next_cursor === "string" ? json.next_cursor : void 0;
          return {
            models: parsed.map((m) => ({ id: m.id, name: m.label, displayName: m.label })),
            nextCursor
          };
        }
      });
      modelsByConnection.set(id, outcome.mergedModels.map((m) => ({
        ...m,
        isDefault: conn.defaultModelId === m.id
      })));
      return outcome.summary;
    },
    async listModels(query) {
      const conn = query.connectionId ? getConnOrThrow(query.connectionId) : null;
      const sourceList = conn ? _nullishCoalesce(modelsByConnection.get(conn.id), () => ( [])) : Array.from(modelsByConnection.values()).flat();
      const q = String(query.q || "").trim().toLowerCase();
      const filtered = sourceList.filter((m) => {
        if (query.providerId && m.providerId !== query.providerId) return false;
        if (query.enabled !== void 0 && m.enabled !== query.enabled) return false;
        if (query.source && m.provenance !== query.source) return false;
        if (query.capability && !m.capabilities[query.capability]) return false;
        if (q && !m.id.toLowerCase().includes(q) && !(m.displayName || "").toLowerCase().includes(q)) {
          return false;
        }
        return true;
      }).sort((a, b) => a.id.localeCompare(b.id));
      const limit = Math.max(1, Math.min(_nullishCoalesce(query.limit, () => ( 50)), 200));
      const startIndex = query.cursor ? filtered.findIndex((m) => m.id > query.cursor) : 0;
      const effectiveStart = startIndex === -1 ? filtered.length : startIndex;
      const items = filtered.slice(effectiveStart, effectiveStart + limit).map((m) => ({
        ...m,
        isDefault: conn ? conn.defaultModelId === m.id : m.isDefault
      }));
      const hasMore = effectiveStart + limit < filtered.length;
      const nextCursor = hasMore && items.length > 0 ? items[items.length - 1].id : void 0;
      return { items, nextCursor, hasMore, total: filtered.length };
    },
    async addManualModel(connectionId, model) {
      const conn = getConnOrThrow(connectionId);
      const list = _nullishCoalesce(modelsByConnection.get(connectionId), () => ( []));
      const cleanId = model.id.trim();
      if (!cleanId) throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.bad-shape", "Model ID is required");
      const entry = {
        id: cleanId,
        providerId: conn.providerId,
        connectionId,
        name: cleanId,
        displayName: _optionalChain([model, 'access', _54 => _54.displayName, 'optionalAccess', _55 => _55.trim, 'call', _56 => _56()]) || cleanId,
        capabilities: _nullishCoalesce(model.capabilities, () => ( {})),
        provenance: "manual",
        enabled: true,
        isDefault: conn.defaultModelId === cleanId
      };
      const idx = list.findIndex((m) => m.id === cleanId);
      if (idx >= 0) list[idx] = entry;
      else list.push(entry);
      modelsByConnection.set(connectionId, list);
      return entry;
    },
    async setDefaultModel(connectionId, modelId) {
      const conn = getConnOrThrow(connectionId);
      const list = _nullishCoalesce(modelsByConnection.get(connectionId), () => ( []));
      const target = list.find((m) => m.id === modelId);
      if (!target) {
        throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.bad-shape", `Model "${modelId}" does not exist in connection "${connectionId}"`, { status: 404 });
      }
      if (!target.enabled) {
        throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.bad-shape", `Cannot set disabled model "${modelId}" as default`, { status: 400 });
      }
      conn.defaultModelId = modelId;
      conn.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    },
    async clearDefaultModel(connectionId) {
      const conn = getConnOrThrow(connectionId);
      conn.defaultModelId = null;
      conn.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    },
    async setModelEnabled(modelId, enabled) {
      for (const [connId, list] of modelsByConnection.entries()) {
        const found = list.find((m) => m.id === modelId);
        if (found) {
          found.enabled = enabled;
          const conn = connections.get(connId);
          if (!enabled && _optionalChain([conn, 'optionalAccess', _57 => _57.defaultModelId]) === modelId) {
            conn.defaultModelId = null;
          }
          return;
        }
      }
      throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.bad-shape", `Model "${modelId}" not found`, { status: 404 });
    },
    async deleteModel(modelId) {
      for (const [connId, list] of modelsByConnection.entries()) {
        const next = list.filter((m) => m.id !== modelId);
        if (next.length !== list.length) {
          modelsByConnection.set(connId, next);
          const conn = connections.get(connId);
          if (_optionalChain([conn, 'optionalAccess', _58 => _58.defaultModelId]) === modelId) conn.defaultModelId = null;
          return;
        }
      }
    },
    async getUsage(connectionId, period) {
      const conn = getConnOrThrow(connectionId);
      const provider = _nullishCoalesce(usageProviders[conn.providerId], () => ( unsupportedUsage));
      return provider.getUsage({ connectionId: conn.id, providerId: conn.providerId, period });
    },
    async deleteConnection(id) {
      connections.delete(id);
      modelsByConnection.delete(id);
    }
  };
}

















































exports.AIClient = AIClient; exports.AIClientError = _chunkQ3YHYSSQcjs.AIClientError; exports.AI_PROVIDERS = _chunkTKO5D7V3cjs.AI_PROVIDERS; exports.ALL_AI_PROVIDERS = _chunkTKO5D7V3cjs.ALL_AI_PROVIDERS; exports.APP_ID_PREFIX = APP_ID_PREFIX; exports.SUPABASE_AI_CONNECTIONS_SQL = SUPABASE_AI_CONNECTIONS_SQL; exports.TTS_PROVIDERS = _chunkQWOIQDK3cjs.TTS_PROVIDERS; exports.anthropicAdapter = anthropicAdapter; exports.appCatalogId = appCatalogId; exports.assertSafeRemoteAiEndpoint = assertSafeRemoteAiEndpoint; exports.buildRemoteEndpointHeaders = buildRemoteEndpointHeaders; exports.catalogProviderKey = _chunkTKO5D7V3cjs.catalogProviderKey; exports.createAIClient = createAIClient; exports.createInMemoryAIManagementService = createInMemoryAIManagementService; exports.createLocalStorageAIConfigStore = createLocalStorageAIConfigStore; exports.createMongoAIConfigStore = createMongoAIConfigStore; exports.createSupabaseAIConfigStore = createSupabaseAIConfigStore; exports.createUnsupportedUsageProvider = _chunkTKO5D7V3cjs.createUnsupportedUsageProvider; exports.decodeMasterKey = decodeMasterKey; exports.discoverAllModels = discoverAllModels; exports.endpointHost = endpointHost; exports.filterAIProviders = _chunkTKO5D7V3cjs.filterAIProviders; exports.filterTTSProviders = _chunkQWOIQDK3cjs.filterTTSProviders; exports.findAppConnection = findAppConnection; exports.findTTSProvider = _chunkQWOIQDK3cjs.findTTSProvider; exports.fromBase64 = fromBase64; exports.generateMasterKey = generateMasterKey; exports.isLocalAIProvider = _chunkTKO5D7V3cjs.isLocalAIProvider; exports.isLocalEndpoint = _chunkQ3YHYSSQcjs.isLocalEndpoint; exports.mapUsageHttpError = _chunkTKO5D7V3cjs.mapUsageHttpError; exports.mergeCatalog = mergeCatalog; exports.normalizeBaseUrl = normalizeBaseUrl; exports.normalizeStoredConnection = normalizeStoredConnection; exports.openAICompatibleAdapter = openAICompatibleAdapter; exports.openSecret = openSecret; exports.parseAppConnections = parseAppConnections; exports.probeTTSServer = _chunkQWOIQDK3cjs.probeTTSServer; exports.providerDisplayName = _chunkTKO5D7V3cjs.providerDisplayName; exports.providerIconFor = _chunkTKO5D7V3cjs.providerIconFor; exports.providerInfo = _chunkTKO5D7V3cjs.providerInfo; exports.renderTTSSetupGuideMarkdown = _chunkQWOIQDK3cjs.renderTTSSetupGuideMarkdown; exports.resolveProviderKey = _chunkTKO5D7V3cjs.resolveProviderKey; exports.sealSecret = sealSecret; exports.selectableModels = selectableModels; exports.storedToAppConnection = storedToAppConnection; exports.stripAppCatalogId = stripAppCatalogId; exports.toAppCatalogConnection = toAppCatalogConnection; exports.toBase64 = toBase64;
//# sourceMappingURL=index.cjs.map