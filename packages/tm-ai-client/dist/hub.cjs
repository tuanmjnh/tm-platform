"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }



var _chunkTKO5D7V3cjs = require('./chunk-TKO5D7V3.cjs');
require('./chunk-QWOIQDK3.cjs');

// src/hub.ts
function createHubAIManagementAdapter(hubClient, options = {}) {
  const unsupportedUsage = _chunkTKO5D7V3cjs.createUnsupportedUsageProvider.call(void 0, 
    "Not supported by TM Hub API (no usage/quota endpoint available)"
  );
  return {
    async listConnectedProviders(scope) {
      const res = await hubClient.ai.catalog(_nullishCoalesce(_optionalChain([scope, 'optionalAccess', _ => _.appId]), () => ( options.appId)));
      const out = [];
      for (const entry of _nullishCoalesce(res.providers, () => ( []))) {
        const conns = _nullishCoalesce(entry.connections, () => ( []));
        if (conns.length === 0) continue;
        const preset = _nullishCoalesce(_chunkTKO5D7V3cjs.providerInfo.call(void 0, entry.provider), () => ( _chunkTKO5D7V3cjs.AI_PROVIDERS.find((p) => p.key === entry.provider)));
        const provider = {
          id: entry.provider,
          name: _nullishCoalesce(_nullishCoalesce(entry.displayName, () => ( _optionalChain([preset, 'optionalAccess', _2 => _2.name]))), () => ( entry.provider)),
          family: _nullishCoalesce(_optionalChain([preset, 'optionalAccess', _3 => _3.family]), () => ( "openai-compatible")),
          icon: _optionalChain([preset, 'optionalAccess', _4 => _4.icon]),
          defaultBaseUrl: _nullishCoalesce(_optionalChain([preset, 'optionalAccess', _5 => _5.defaultBaseUrl]), () => ( null)),
          keyless: _nullishCoalesce(_optionalChain([preset, 'optionalAccess', _6 => _6.keyless]), () => ( false)),
          docsUrl: _nullishCoalesce(_optionalChain([preset, 'optionalAccess', _7 => _7.docsUrl]), () => ( null)),
          supportsUsage: false,
          supportsDiscovery: true,
          category: _optionalChain([preset, 'optionalAccess', _8 => _8.category]),
          vendor: _optionalChain([preset, 'optionalAccess', _9 => _9.vendor]),
          capabilities: _optionalChain([preset, 'optionalAccess', _10 => _10.capabilities]),
          isLocal: _optionalChain([preset, 'optionalAccess', _11 => _11.isLocal])
        };
        out.push({
          provider,
          connections: conns.map((c) => ({
            id: c.id,
            providerId: entry.provider,
            name: c.name,
            mode: "hub",
            trustClass: "managed",
            baseUrl: _nullishCoalesce(_nullishCoalesce(c.baseUrl, () => ( _optionalChain([preset, 'optionalAccess', _12 => _12.defaultBaseUrl]))), () => ( "")),
            enabled: _nullishCoalesce(c.enabled, () => ( true)),
            hasSecret: true,
            defaultModelId: _nullishCoalesce(c.defaultModel, () => ( null)),
            healthStatus: "untested",
            createdAt: "",
            updatedAt: ""
          }))
        });
      }
      return out;
    },
    async listModels(query) {
      const res = await hubClient.ai.catalog(_nullishCoalesce(_optionalChain([query, 'access', _13 => _13.scope, 'optionalAccess', _14 => _14.appId]), () => ( options.appId)));
      const q = String(query.q || "").trim().toLowerCase();
      const items = (_nullishCoalesce(res.providers, () => ( []))).filter((p) => !query.providerId || p.provider === query.providerId).flatMap(
        (p) => (_nullishCoalesce(p.models, () => ( []))).map((m) => ({
          id: m.id,
          providerId: p.provider,
          connectionId: _nullishCoalesce(query.connectionId, () => ( null)),
          name: m.id,
          displayName: _nullishCoalesce(m.displayName, () => ( m.id)),
          capabilities: {},
          provenance: "provider-reported",
          enabled: _nullishCoalesce(m.enabled, () => ( true))
        }))
      ).filter((m) => !q || m.id.toLowerCase().includes(q) || (m.displayName || "").toLowerCase().includes(q));
      return { items, hasMore: false, total: items.length };
    },
    async getUsage(connectionId, providerId = "tm-hub") {
      return unsupportedUsage.getUsage({ connectionId, providerId });
    }
  };
}


exports.createHubAIManagementAdapter = createHubAIManagementAdapter;
//# sourceMappingURL=hub.cjs.map