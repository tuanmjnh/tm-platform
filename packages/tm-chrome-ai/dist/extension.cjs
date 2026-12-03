"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }

var _chunk6ISJL34Ncjs = require('./chunk-6ISJL34N.cjs');



var _chunkQGRMNJCNcjs = require('./chunk-QGRMNJCN.cjs');

// src/extension.ts
function detectExtensionSurface(input = {}) {
  const scope = globalThis;
  const isServiceWorker = _nullishCoalesce(input.isServiceWorker, () => ( (typeof scope.ServiceWorkerGlobalScope !== "undefined" && typeof scope.window === "undefined")));
  if (isServiceWorker) return "service-worker";
  const href = (_nullishCoalesce(_nullishCoalesce(input.href, () => ( _optionalChain([scope, 'access', _ => _.location, 'optionalAccess', _2 => _2.href]))), () => ( ""))).toLowerCase();
  const hasWindow = _nullishCoalesce(input.hasWindow, () => ( typeof scope.window !== "undefined"));
  if (!hasWindow && !href) return "unknown";
  if (input.offscreenHint || /offscreen(\.html)?(\?|#|$)/i.test(href)) {
    return "offscreen";
  }
  if (input.sidePanelHint || /side[-_]?panel(\.html)?(\?|#|$)/i.test(href)) {
    return "side-panel";
  }
  if (input.optionsHint || /options(\.html)?(\?|#|$)/i.test(href)) {
    return "options";
  }
  if (input.popupViewMatch || /popup(\.html)?(\?|#|$)/i.test(href)) {
    return "popup";
  }
  try {
    const getViews = _optionalChain([scope, 'access', _3 => _3.chrome, 'optionalAccess', _4 => _4.extension, 'optionalAccess', _5 => _5.getViews]);
    if (typeof getViews === "function" && typeof scope.window !== "undefined") {
      const popups = getViews({ type: "popup" });
      if (Array.isArray(popups) && popups.includes(scope.window)) {
        return "popup";
      }
    }
  } catch (e) {
  }
  if (href.startsWith("http://") || href.startsWith("https://")) {
    return "web-tab";
  }
  if (href.startsWith("chrome-extension://")) {
    return "side-panel";
  }
  return "unknown";
}
function assertSafeLongRunningSurface(action, options = {}) {
  const surface = _nullishCoalesce(options.surface, () => ( detectExtensionSurface(options.detectionInput)));
  if (surface === "popup" && !options.allowPopup) {
    const label = action === "download" ? "Kh\xF4ng n\xEAn t\u1EA3i m\xF4 h\xECnh AI (~4GB) trong Popup v\xEC Popup s\u1EBD t\u1EF1 \u0111\xF3ng khi click ra ngo\xE0i v\xE0 ng\u1EAFt k\u1EBFt n\u1ED1i ti\u1EBFn tr\xECnh t\u1EA3i." : "Kh\xF4ng n\xEAn ch\u1EA1y ti\u1EBFn tr\xECnh t\u1EA1o n\u1ED9i dung d\xE0i trong Popup v\xEC Popup s\u1EBD t\u1EF1 \u0111\xF3ng v\xE0 h\u1EE7y session Gemini Nano.";
    throw new (0, _chunkQGRMNJCNcjs.ChromeAIError)(
      "chrome-ai.extension-popup-blocked",
      `${label} H\xE3y m\u1EDF Side Panel, trang Options/Settings (tab \u0111\u1EA7y \u0111\u1EE7) ho\u1EB7c Offscreen Document \u0111\u1EC3 th\u1EF1c hi\u1EC7n.`,
      { fallbackSuggested: false, surface }
    );
  }
  if (surface === "service-worker" && !options.allowServiceWorker) {
    throw new (0, _chunkQGRMNJCNcjs.ChromeAIError)(
      "chrome-ai.extension-popup-blocked",
      "Kh\xF4ng n\xEAn gi\u1EEF session Gemini Nano ho\u1EB7c t\u1EA3i m\xF4 h\xECnh d\xE0i trong MV3 Service Worker (d\u1EC5 b\u1ECB ng\u1EE7 \u0111\xF4ng sau 30 gi\xE2y). H\xE3y chuy\u1EC3n sang Offscreen Document ho\u1EB7c Side Panel.",
      { fallbackSuggested: false, surface }
    );
  }
  return surface;
}
async function downloadChromeLocalModelsFromExtension(options = {}) {
  assertSafeLongRunningSurface("download", options);
  return _chunk6ISJL34Ncjs.downloadChromeLocalModels.call(void 0, options);
}
var DEFAULT_STORAGE_PREFIX = "tm.ai.config.v1";
function createChromeStorageAIConfigStore(storageArea, ownerId, options = {}) {
  const key = `${options.keyPrefix || DEFAULT_STORAGE_PREFIX}.${ownerId}`;
  async function read() {
    const bag = await storageArea.get(key);
    const raw = _optionalChain([bag, 'optionalAccess', _6 => _6[key]]);
    if (Array.isArray(raw)) {
      return raw.filter(
        (entry) => Boolean(entry && typeof entry === "object" && typeof entry.connectionId === "string")
      );
    }
    if (typeof raw === "string" && raw.trim()) {
      try {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed.filter(
          (entry) => Boolean(entry && typeof entry === "object" && typeof entry.connectionId === "string")
        ) : [];
      } catch (e2) {
        return [];
      }
    }
    return [];
  }
  async function write(records) {
    await storageArea.set({ [key]: records });
  }
  function cleanModels(models) {
    const seen = /* @__PURE__ */ new Set();
    const out = [];
    for (const m of _nullishCoalesce(models, () => ( []))) {
      const modelId = String(_nullishCoalesce(_optionalChain([m, 'optionalAccess', _7 => _7.modelId]), () => ( ""))).trim();
      if (!modelId || seen.has(modelId)) continue;
      seen.add(modelId);
      out.push({
        modelId,
        ...typeof m.displayName === "string" && m.displayName.trim() ? { displayName: m.displayName.trim() } : {},
        enabled: m.enabled !== false,
        ...m.isPrimary ? { isPrimary: true } : {},
        ...typeof m.discoveredAt === "string" && m.discoveredAt ? { discoveredAt: m.discoveredAt } : {}
      });
    }
    return out;
  }
  return {
    async listConnections() {
      return read();
    },
    async upsertConnection(input) {
      const connectionId = String(_nullishCoalesce(input.connectionId, () => ( ""))).trim();
      if (!connectionId) {
        throw new (0, _chunkQGRMNJCNcjs.ChromeAIError)("chrome-ai.invalid-input", "connectionId is required", {
          fallbackSuggested: false
        });
      }
      const records = await read();
      const idx = records.findIndex((r) => r.connectionId === connectionId);
      const now = (/* @__PURE__ */ new Date()).toISOString();
      const next = {
        ownerId,
        connectionId,
        providerKey: String(_nullishCoalesce(input.providerKey, () => ( ""))).trim() || "custom",
        baseUrl: String(_nullishCoalesce(input.baseUrl, () => ( ""))).trim().replace(/\/+$/, ""),
        apiKeyCipher: String(_nullishCoalesce(input.apiKeyCipher, () => ( ""))).trim(),
        ...input.apiKeyEnv ? { apiKeyEnv: String(input.apiKeyEnv).trim() } : {},
        enabled: input.enabled !== false,
        models: cleanModels(input.models),
        createdAt: idx >= 0 ? records[idx].createdAt || now : now,
        updatedAt: now
      };
      if (idx >= 0) records[idx] = next;
      else records.push(next);
      await write(records);
      return next;
    },
    async removeConnection(connectionId) {
      const records = await read();
      await write(records.filter((r) => r.connectionId !== connectionId));
    },
    async replaceModels(connectionId, models) {
      const records = await read();
      const idx = records.findIndex((r) => r.connectionId === connectionId);
      if (idx < 0) return;
      records[idx] = {
        ...records[idx],
        models: cleanModels(models),
        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
      };
      await write(records);
    }
  };
}
function registerExtensionLifecycleCleanup(options = {}) {
  const pool = _nullishCoalesce(options.pool, () => ( _chunkQGRMNJCNcjs.defaultChromeAISessionPool));
  const scope = globalThis;
  const target = _nullishCoalesce(options.target, () => ( scope));
  const onSuspend = _nullishCoalesce(options.onSuspendEvent, () => ( _optionalChain([scope, 'access', _8 => _8.chrome, 'optionalAccess', _9 => _9.runtime, 'optionalAccess', _10 => _10.onSuspend])));
  const cleanup = () => {
    pool.destroyAll();
  };
  _optionalChain([target, 'optionalAccess', _11 => _11.addEventListener, 'optionalCall', _12 => _12("pagehide", cleanup)]);
  _optionalChain([target, 'optionalAccess', _13 => _13.addEventListener, 'optionalCall', _14 => _14("beforeunload", cleanup)]);
  _optionalChain([onSuspend, 'optionalAccess', _15 => _15.addListener, 'optionalCall', _16 => _16(cleanup)]);
  return () => {
    _optionalChain([target, 'optionalAccess', _17 => _17.removeEventListener, 'optionalCall', _18 => _18("pagehide", cleanup)]);
    _optionalChain([target, 'optionalAccess', _19 => _19.removeEventListener, 'optionalCall', _20 => _20("beforeunload", cleanup)]);
    _optionalChain([onSuspend, 'optionalAccess', _21 => _21.removeListener, 'optionalCall', _22 => _22(cleanup)]);
  };
}






exports.assertSafeLongRunningSurface = assertSafeLongRunningSurface; exports.createChromeStorageAIConfigStore = createChromeStorageAIConfigStore; exports.detectExtensionSurface = detectExtensionSurface; exports.downloadChromeLocalModelsFromExtension = downloadChromeLocalModelsFromExtension; exports.registerExtensionLifecycleCleanup = registerExtensionLifecycleCleanup;
//# sourceMappingURL=extension.cjs.map