import {
  downloadChromeLocalModels
} from "./chunk-SQSHUGZ6.js";
import {
  ChromeAIError,
  defaultChromeAISessionPool
} from "./chunk-ALQWMRCG.js";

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
    const label = action === "download" ? "Do not download the ~4GB AI model inside an Extension Popup because clicking outside closes the Popup and disconnects progress monitoring." : "Do not run long AI generation inside an Extension Popup because clicking outside closes the Popup and destroys the active session.";
    throw new ChromeAIError(
      "chrome-ai.extension-popup-blocked",
      `${label} Open the Side Panel, Options page, or an Offscreen Document instead.`,
      { fallbackSuggested: false, surface }
    );
  }
  if (surface === "service-worker" && !options.allowServiceWorker) {
    throw new ChromeAIError(
      "chrome-ai.extension-popup-blocked",
      "Do not hold Gemini Nano sessions or run long downloads inside an MV3 Service Worker (it may suspend after 30s idle). Use an Offscreen Document or Side Panel instead.",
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