import {
  downloadChromeLocalModels
} from "./chunk-MMBDWFMD.js";
import {
  ChromeAIError,
  defaultChromeAISessionPool
} from "./chunk-PO35DZRG.js";

// src/extension.ts
function detectExtensionSurface(input = {}) {
  const scope = globalThis;
  const isServiceWorker = input.isServiceWorker ?? (typeof scope.ServiceWorkerGlobalScope !== "undefined" && typeof scope.window === "undefined");
  if (isServiceWorker) return "service-worker";
  const href = (input.href ?? scope.location?.href ?? "").toLowerCase();
  const hasWindow = input.hasWindow ?? typeof scope.window !== "undefined";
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
    const getViews = scope.chrome?.extension?.getViews;
    if (typeof getViews === "function" && typeof scope.window !== "undefined") {
      const popups = getViews({ type: "popup" });
      if (Array.isArray(popups) && popups.includes(scope.window)) {
        return "popup";
      }
    }
  } catch {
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
  const surface = options.surface ?? detectExtensionSurface(options.detectionInput);
  if (surface === "popup" && !options.allowPopup) {
    const label = action === "download" ? "Kh\xF4ng n\xEAn t\u1EA3i m\xF4 h\xECnh AI (~4GB) trong Popup v\xEC Popup s\u1EBD t\u1EF1 \u0111\xF3ng khi click ra ngo\xE0i v\xE0 ng\u1EAFt k\u1EBFt n\u1ED1i ti\u1EBFn tr\xECnh t\u1EA3i." : "Kh\xF4ng n\xEAn ch\u1EA1y ti\u1EBFn tr\xECnh t\u1EA1o n\u1ED9i dung d\xE0i trong Popup v\xEC Popup s\u1EBD t\u1EF1 \u0111\xF3ng v\xE0 h\u1EE7y session Gemini Nano.";
    throw new ChromeAIError(
      "chrome-ai.extension-popup-blocked",
      `${label} H\xE3y m\u1EDF Side Panel, trang Options/Settings (tab \u0111\u1EA7y \u0111\u1EE7) ho\u1EB7c Offscreen Document \u0111\u1EC3 th\u1EF1c hi\u1EC7n.`,
      { fallbackSuggested: false, surface }
    );
  }
  if (surface === "service-worker" && !options.allowServiceWorker) {
    throw new ChromeAIError(
      "chrome-ai.extension-popup-blocked",
      "Kh\xF4ng n\xEAn gi\u1EEF session Gemini Nano ho\u1EB7c t\u1EA3i m\xF4 h\xECnh d\xE0i trong MV3 Service Worker (d\u1EC5 b\u1ECB ng\u1EE7 \u0111\xF4ng sau 30 gi\xE2y). H\xE3y chuy\u1EC3n sang Offscreen Document ho\u1EB7c Side Panel.",
      { fallbackSuggested: false, surface }
    );
  }
  return surface;
}
async function downloadChromeLocalModelsFromExtension(options = {}) {
  assertSafeLongRunningSurface("download", options);
  return downloadChromeLocalModels(options);
}
var DEFAULT_STORAGE_PREFIX = "tm.ai.config.v1";
function createChromeStorageAIConfigStore(storageArea, ownerId, options = {}) {
  const key = `${options.keyPrefix || DEFAULT_STORAGE_PREFIX}.${ownerId}`;
  async function read() {
    const bag = await storageArea.get(key);
    const raw = bag?.[key];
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
      } catch {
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
    for (const m of models ?? []) {
      const modelId = String(m?.modelId ?? "").trim();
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
      const connectionId = String(input.connectionId ?? "").trim();
      if (!connectionId) {
        throw new ChromeAIError("chrome-ai.invalid-input", "connectionId is required", {
          fallbackSuggested: false
        });
      }
      const records = await read();
      const idx = records.findIndex((r) => r.connectionId === connectionId);
      const now = (/* @__PURE__ */ new Date()).toISOString();
      const next = {
        ownerId,
        connectionId,
        providerKey: String(input.providerKey ?? "").trim() || "custom",
        baseUrl: String(input.baseUrl ?? "").trim().replace(/\/+$/, ""),
        apiKeyCipher: String(input.apiKeyCipher ?? "").trim(),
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
  const pool = options.pool ?? defaultChromeAISessionPool;
  const scope = globalThis;
  const target = options.target ?? scope;
  const onSuspend = options.onSuspendEvent ?? scope.chrome?.runtime?.onSuspend;
  const cleanup = () => {
    pool.destroyAll();
  };
  target?.addEventListener?.("pagehide", cleanup);
  target?.addEventListener?.("beforeunload", cleanup);
  onSuspend?.addListener?.(cleanup);
  return () => {
    target?.removeEventListener?.("pagehide", cleanup);
    target?.removeEventListener?.("beforeunload", cleanup);
    onSuspend?.removeListener?.(cleanup);
  };
}
export {
  assertSafeLongRunningSurface,
  createChromeStorageAIConfigStore,
  detectExtensionSurface,
  downloadChromeLocalModelsFromExtension,
  registerExtensionLifecycleCleanup
};
//# sourceMappingURL=extension.js.map