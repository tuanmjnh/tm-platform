"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }// src/config/providers.ts
var AI_PROVIDERS = [
  {
    key: "openai",
    name: "OpenAI",
    family: "openai-compatible",
    icon: "i-simple-icons-openai",
    defaultBaseUrl: "https://api.openai.com/v1",
    keyless: false,
    docsUrl: "https://platform.openai.com/docs/api-reference"
  },
  {
    key: "anthropic",
    name: "Anthropic",
    family: "anthropic",
    icon: "i-simple-icons-anthropic",
    defaultBaseUrl: "https://api.anthropic.com",
    keyless: false,
    docsUrl: "https://docs.anthropic.com"
  },
  {
    key: "google_ai",
    name: "Google AI (Gemini)",
    family: "openai-compatible",
    icon: "i-simple-icons-google",
    defaultBaseUrl: "https://generativelanguage.googleapis.com/v1beta/openai",
    keyless: false,
    docsUrl: "https://ai.google.dev/api"
  },
  {
    key: "groq",
    name: "Groq",
    family: "openai-compatible",
    icon: "i-lucide-zap",
    defaultBaseUrl: "https://api.groq.com/openai/v1",
    keyless: false,
    docsUrl: "https://console.groq.com/docs"
  },
  {
    key: "deepseek",
    name: "DeepSeek",
    family: "openai-compatible",
    icon: "i-simple-icons-deepseek",
    defaultBaseUrl: "https://api.deepseek.com/v1",
    keyless: false,
    docsUrl: "https://api-docs.deepseek.com"
  },
  {
    key: "mistral",
    name: "Mistral AI",
    family: "openai-compatible",
    icon: "i-simple-icons-mistralai",
    defaultBaseUrl: "https://api.mistral.ai/v1",
    keyless: false,
    docsUrl: "https://docs.mistral.ai"
  },
  {
    key: "together",
    name: "Together AI",
    family: "openai-compatible",
    icon: "i-lucide-cloud",
    defaultBaseUrl: "https://api.together.xyz/v1",
    keyless: false,
    docsUrl: "https://docs.together.ai"
  },
  {
    key: "cerebras",
    name: "Cerebras",
    family: "openai-compatible",
    icon: "i-lucide-cpu",
    defaultBaseUrl: "https://api.cerebras.ai/v1",
    keyless: false,
    docsUrl: "https://inference-docs.cerebras.ai"
  },
  {
    key: "cohere",
    name: "Cohere (compatibility API)",
    family: "openai-compatible",
    icon: "i-lucide-orbit",
    defaultBaseUrl: "https://api.cohere.ai/compatibility/v1",
    keyless: false,
    docsUrl: "https://docs.cohere.com"
  },
  {
    key: "github_models",
    name: "GitHub Models",
    family: "openai-compatible",
    icon: "i-simple-icons-github",
    defaultBaseUrl: "https://models.inference.ai.azure.com",
    keyless: false,
    docsUrl: "https://docs.github.com/en/github-models"
  },
  {
    key: "openrouter",
    name: "OpenRouter",
    family: "openai-compatible",
    icon: "i-simple-icons-openrouter",
    defaultBaseUrl: "https://openrouter.ai/api/v1",
    keyless: false,
    docsUrl: "https://openrouter.ai/docs/api-reference"
  },
  {
    key: "nvidia",
    name: "NVIDIA NIM",
    family: "openai-compatible",
    icon: "i-simple-icons-nvidia",
    defaultBaseUrl: "https://integrate.api.nvidia.com/v1",
    keyless: false,
    docsUrl: "https://docs.api.nvidia.com/nim"
  },
  {
    key: "amd_radeon",
    name: "AMD Radeon AI",
    family: "openai-compatible",
    icon: "i-simple-icons-amd",
    defaultBaseUrl: "https://developer.amd.com.cn/radeon/api/v1",
    keyless: false,
    docsUrl: "https://developer.amd.com.cn/radeon/api/v1"
  },
  {
    key: "huggingface",
    name: "Hugging Face Router",
    family: "openai-compatible",
    icon: "i-lucide-boxes",
    defaultBaseUrl: "https://router.huggingface.co/v1",
    keyless: false,
    docsUrl: "https://huggingface.co/docs/inference-providers"
  },
  {
    key: "zhipu",
    name: "Zhipu AI",
    family: "openai-compatible",
    icon: "i-lucide-sparkles",
    defaultBaseUrl: "https://open.bigmodel.cn/api/paas/v4",
    keyless: false,
    docsUrl: "https://open.bigmodel.cn/dev/api"
  },
  {
    key: "ollama",
    name: "Ollama (local)",
    family: "openai-compatible",
    icon: "i-simple-icons-ollama",
    defaultBaseUrl: "http://127.0.0.1:11434/v1",
    keyless: true,
    docsUrl: "https://github.com/ollama/ollama/blob/main/docs/api.md"
  },
  {
    key: "freellmapi",
    name: "FreeLLMAPI deployment",
    family: "openai-compatible",
    icon: "i-lucide-route",
    defaultBaseUrl: "http://127.0.0.1:31415/v1",
    keyless: true,
    docsUrl: null
  },
  {
    key: "chrome_local",
    name: "Chrome Built-in AI (Gemini Nano - Local)",
    family: "chrome-local",
    icon: "i-simple-icons-googlechrome",
    defaultBaseUrl: null,
    keyless: true,
    docsUrl: "https://developer.chrome.com/docs/ai/built-in"
  },
  {
    key: "opencode",
    name: "OpenCode server",
    family: "openai-compatible",
    icon: "i-lucide-terminal",
    defaultBaseUrl: null,
    keyless: false,
    docsUrl: null
  },
  {
    key: "custom_openai",
    name: "Custom (OpenAI-compatible)",
    family: "openai-compatible",
    icon: "i-lucide-plug",
    defaultBaseUrl: null,
    keyless: false,
    docsUrl: null
  },
  {
    key: "custom",
    name: "Custom endpoint",
    family: "openai-compatible",
    icon: "i-lucide-bot",
    defaultBaseUrl: null,
    keyless: false,
    docsUrl: null
  }
];
var BY_KEY = new Map(AI_PROVIDERS.map((provider) => [provider.key, provider]));
function providerInfo(key) {
  const value = typeof key === "string" ? key.trim().toLowerCase() : "";
  return value ? BY_KEY.get(value) : void 0;
}
function resolveProviderKey(raw) {
  const value = typeof raw === "string" ? raw.trim().toLowerCase() : "";
  if (!value) return null;
  if (BY_KEY.has(value)) return value;
  if (value === "chrome-local") return "chrome_local";
  if (value === "openai-compatible" || value === "openai_compatible") return "custom";
  return null;
}
function catalogProviderKey(raw) {
  const value = typeof raw === "string" ? raw.trim() : "";
  return _nullishCoalesce(resolveProviderKey(value), () => ( (value || "custom")));
}
function providerDisplayName(key) {
  return _nullishCoalesce(_optionalChain([providerInfo, 'call', _ => _(key), 'optionalAccess', _2 => _2.name]), () => ( (typeof key === "string" && key.trim() ? key.trim() : "Custom endpoint")));
}
function providerIconFor(key, family) {
  const info = providerInfo(key);
  if (info) return info.icon;
  if (family === "anthropic") return "i-simple-icons-anthropic";
  if (family === "chrome-local") return "i-simple-icons-googlechrome";
  return "i-lucide-bot";
}

// src/management/usage.ts
function createUnsupportedUsageProvider(message = "Not supported by this provider/API", docsUrl) {
  return {
    async getUsage(input) {
      return {
        providerId: input.providerId,
        connectionId: input.connectionId,
        fetchedAt: (/* @__PURE__ */ new Date()).toISOString(),
        status: "unsupported",
        metrics: [],
        message,
        docsUrl
      };
    }
  };
}
function mapUsageHttpError(status, input) {
  const fetchedAt = (/* @__PURE__ */ new Date()).toISOString();
  if (status === 401 || status === 403) {
    return {
      providerId: input.providerId,
      connectionId: input.connectionId,
      fetchedAt,
      status: "not_authorized",
      metrics: [],
      message: "Provider credential lacks organization/usage read permissions",
      docsUrl: input.docsUrl
    };
  }
  if (status === 429) {
    return {
      providerId: input.providerId,
      connectionId: input.connectionId,
      fetchedAt,
      status: "temporarily_unavailable",
      metrics: [],
      message: "Rate limited while querying usage endpoint (429)",
      docsUrl: input.docsUrl
    };
  }
  return {
    providerId: input.providerId,
    connectionId: input.connectionId,
    fetchedAt,
    status: "temporarily_unavailable",
    metrics: [],
    message: `Usage endpoint returned HTTP ${status}`,
    docsUrl: input.docsUrl
  };
}










exports.AI_PROVIDERS = AI_PROVIDERS; exports.providerInfo = providerInfo; exports.resolveProviderKey = resolveProviderKey; exports.catalogProviderKey = catalogProviderKey; exports.providerDisplayName = providerDisplayName; exports.providerIconFor = providerIconFor; exports.createUnsupportedUsageProvider = createUnsupportedUsageProvider; exports.mapUsageHttpError = mapUsageHttpError;
//# sourceMappingURL=chunk-YO5SQSN6.cjs.map