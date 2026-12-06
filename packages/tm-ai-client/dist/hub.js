import {
  AI_PROVIDERS,
  createUnsupportedUsageProvider,
  providerInfo
} from "./chunk-TGQEC4WH.js";
import "./chunk-4GPOMWI3.js";

// src/hub.ts
function createHubAIManagementAdapter(hubClient, options = {}) {
  const unsupportedUsage = createUnsupportedUsageProvider(
    "Not supported by TM Hub API (no usage/quota endpoint available)"
  );
  return {
    async listConnectedProviders(scope) {
      const res = await hubClient.ai.catalog(scope?.appId ?? options.appId);
      const out = [];
      for (const entry of res.providers ?? []) {
        const conns = entry.connections ?? [];
        if (conns.length === 0) continue;
        const preset = providerInfo(entry.provider) ?? AI_PROVIDERS.find((p) => p.key === entry.provider);
        const provider = {
          id: entry.provider,
          name: entry.displayName ?? preset?.name ?? entry.provider,
          family: preset?.family ?? "openai-compatible",
          icon: preset?.icon,
          defaultBaseUrl: preset?.defaultBaseUrl ?? null,
          keyless: preset?.keyless ?? false,
          docsUrl: preset?.docsUrl ?? null,
          supportsUsage: false,
          supportsDiscovery: true,
          category: preset?.category,
          vendor: preset?.vendor,
          capabilities: preset?.capabilities,
          isLocal: preset?.isLocal
        };
        out.push({
          provider,
          connections: conns.map((c) => ({
            id: c.id,
            providerId: entry.provider,
            name: c.name,
            mode: "hub",
            trustClass: "managed",
            baseUrl: c.baseUrl ?? preset?.defaultBaseUrl ?? "",
            enabled: c.enabled ?? true,
            hasSecret: true,
            defaultModelId: c.defaultModel ?? null,
            healthStatus: "untested",
            createdAt: "",
            updatedAt: ""
          }))
        });
      }
      return out;
    },
    async listModels(query) {
      const res = await hubClient.ai.catalog(query.scope?.appId ?? options.appId);
      const q = String(query.q || "").trim().toLowerCase();
      const items = (res.providers ?? []).filter((p) => !query.providerId || p.provider === query.providerId).flatMap(
        (p) => (p.models ?? []).map((m) => ({
          id: m.id,
          providerId: p.provider,
          connectionId: query.connectionId ?? null,
          name: m.id,
          displayName: m.displayName ?? m.id,
          capabilities: {},
          provenance: "provider-reported",
          enabled: m.enabled ?? true
        }))
      ).filter((m) => !q || m.id.toLowerCase().includes(q) || (m.displayName || "").toLowerCase().includes(q));
      return { items, hasMore: false, total: items.length };
    },
    async getUsage(connectionId, providerId = "tm-hub") {
      return unsupportedUsage.getUsage({ connectionId, providerId });
    }
  };
}
export {
  createHubAIManagementAdapter
};
//# sourceMappingURL=hub.js.map