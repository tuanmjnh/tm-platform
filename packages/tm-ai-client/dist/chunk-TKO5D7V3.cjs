"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }

var _chunkQWOIQDK3cjs = require('./chunk-QWOIQDK3.cjs');

// src/config/providers.ts
var AI_PROVIDERS = [
  {
    key: "openai",
    name: "OpenAI",
    family: "openai-compatible",
    icon: "i-simple-icons-openai",
    defaultBaseUrl: "https://api.openai.com/v1",
    keyless: false,
    docsUrl: "https://platform.openai.com/docs/api-reference",
    category: "cloud",
    vendor: "OpenAI",
    envHint: "OPENAI_API_KEY",
    capabilities: ["chat", "streaming", "structured_json", "reasoning", "vision", "tts", "transcription", "embeddings", "tools"],
    description: "OpenAI GPT, o-series reasoning, Realtime, and Audio/TTS endpoints.",
    maturity: "stable",
    featured: true,
    isLocal: false
  },
  {
    key: "anthropic",
    name: "Anthropic",
    family: "anthropic",
    icon: "i-simple-icons-anthropic",
    defaultBaseUrl: "https://api.anthropic.com",
    keyless: false,
    docsUrl: "https://docs.anthropic.com",
    category: "cloud",
    vendor: "Anthropic",
    aliases: ["claude"],
    envHint: "ANTHROPIC_API_KEY",
    capabilities: ["chat", "streaming", "structured_json", "reasoning", "vision", "tools"],
    description: "Anthropic Claude Messages API with native SSE streaming and vision.",
    maturity: "stable",
    featured: true,
    isLocal: false
  },
  {
    key: "google_ai",
    name: "Google AI (Gemini)",
    family: "openai-compatible",
    icon: "i-simple-icons-google",
    defaultBaseUrl: "https://generativelanguage.googleapis.com/v1beta/openai",
    keyless: false,
    docsUrl: "https://ai.google.dev/api",
    category: "cloud",
    vendor: "Google",
    aliases: ["google-ai", "google", "gemini", "google-gemini", "google-gemini-openai"],
    envHint: "GEMINI_API_KEY",
    capabilities: ["chat", "streaming", "structured_json", "reasoning", "vision", "tools"],
    description: "Google Gemini Developer API OpenAI-compatible endpoint.",
    maturity: "stable",
    featured: true,
    isLocal: false
  },
  {
    key: "xai",
    name: "xAI (Grok)",
    family: "openai-compatible",
    icon: "i-lucide-sparkles",
    defaultBaseUrl: "https://api.x.ai/v1",
    keyless: false,
    docsUrl: "https://docs.x.ai",
    category: "cloud",
    vendor: "xAI",
    aliases: ["x-ai", "grok"],
    envHint: "XAI_API_KEY",
    capabilities: ["chat", "streaming", "structured_json", "reasoning", "vision", "tools"],
    description: "xAI Grok models via OpenAI-compatible chat and vision endpoints.",
    maturity: "stable",
    isLocal: false
  },
  {
    key: "groq",
    name: "Groq",
    family: "openai-compatible",
    icon: "i-lucide-zap",
    defaultBaseUrl: "https://api.groq.com/openai/v1",
    keyless: false,
    docsUrl: "https://console.groq.com/docs",
    category: "cloud",
    vendor: "Groq",
    envHint: "GROQ_API_KEY",
    capabilities: ["chat", "streaming", "structured_json", "reasoning", "transcription", "tools"],
    description: "Ultra-low-latency LPU inference for Llama, Qwen, and Whisper models.",
    maturity: "stable",
    isLocal: false
  },
  {
    key: "deepseek",
    name: "DeepSeek",
    family: "openai-compatible",
    icon: "i-simple-icons-deepseek",
    defaultBaseUrl: "https://api.deepseek.com/v1",
    keyless: false,
    docsUrl: "https://api-docs.deepseek.com",
    category: "cloud",
    vendor: "DeepSeek",
    envHint: "DEEPSEEK_API_KEY",
    capabilities: ["chat", "streaming", "structured_json", "reasoning", "tools"],
    description: "DeepSeek Chat and Reasoner (R1) models via OpenAI-compatible REST API.",
    maturity: "stable",
    isLocal: false
  },
  {
    key: "mistral",
    name: "Mistral AI",
    family: "openai-compatible",
    icon: "i-simple-icons-mistralai",
    defaultBaseUrl: "https://api.mistral.ai/v1",
    keyless: false,
    docsUrl: "https://docs.mistral.ai",
    category: "cloud",
    vendor: "Mistral",
    envHint: "MISTRAL_API_KEY",
    capabilities: ["chat", "streaming", "structured_json", "vision", "embeddings", "tools"],
    description: "Mistral Large, Codestral, and Pixtral multimodal endpoints.",
    maturity: "stable",
    isLocal: false
  },
  {
    key: "perplexity",
    name: "Perplexity (Sonar)",
    family: "openai-compatible",
    icon: "i-lucide-search",
    defaultBaseUrl: "https://api.perplexity.ai",
    keyless: false,
    docsUrl: "https://docs.perplexity.ai",
    category: "cloud",
    vendor: "Perplexity",
    aliases: ["sonar"],
    envHint: "PERPLEXITY_API_KEY",
    capabilities: ["chat", "streaming", "reasoning"],
    description: "Web-grounded research and synthesis via Perplexity Sonar models.",
    maturity: "stable",
    isLocal: false
  },
  {
    key: "together",
    name: "Together AI",
    family: "openai-compatible",
    icon: "i-lucide-cloud",
    defaultBaseUrl: "https://api.together.xyz/v1",
    keyless: false,
    docsUrl: "https://docs.together.ai",
    category: "gateway",
    vendor: "Together",
    envHint: "TOGETHER_API_KEY",
    capabilities: ["chat", "streaming", "structured_json", "reasoning", "embeddings", "tools"],
    description: "Serverless open-weights inference cluster for Llama, Qwen, and DeepSeek.",
    maturity: "stable",
    isLocal: false
  },
  {
    key: "fireworks",
    name: "Fireworks AI",
    family: "openai-compatible",
    icon: "i-lucide-flame",
    defaultBaseUrl: "https://api.fireworks.ai/inference/v1",
    keyless: false,
    docsUrl: "https://docs.fireworks.ai",
    category: "gateway",
    vendor: "Fireworks",
    envHint: "FIREWORKS_API_KEY",
    capabilities: ["chat", "streaming", "structured_json", "tools"],
    description: "High-throughput compound AI and open-model inference gateway.",
    maturity: "stable",
    isLocal: false
  },
  {
    key: "siliconflow",
    name: "SiliconFlow",
    family: "openai-compatible",
    icon: "i-lucide-layers",
    defaultBaseUrl: "https://api.siliconflow.cn/v1",
    keyless: false,
    docsUrl: "https://docs.siliconflow.cn",
    category: "gateway",
    vendor: "SiliconFlow",
    envHint: "SILICONFLOW_API_KEY",
    capabilities: ["chat", "streaming", "structured_json", "reasoning", "embeddings"],
    description: "Multi-model inference gateway hosting DeepSeek, Qwen, and GLM families.",
    maturity: "stable",
    isLocal: false
  },
  {
    key: "cerebras",
    name: "Cerebras",
    family: "openai-compatible",
    icon: "i-lucide-cpu",
    defaultBaseUrl: "https://api.cerebras.ai/v1",
    keyless: false,
    docsUrl: "https://inference-docs.cerebras.ai",
    category: "cloud",
    vendor: "Cerebras",
    envHint: "CEREBRAS_API_KEY",
    capabilities: ["chat", "streaming", "structured_json", "reasoning"],
    description: "High-speed wafer-scale inference for Llama and Qwen models.",
    maturity: "stable",
    isLocal: false
  },
  {
    key: "cohere",
    name: "Cohere (compatibility API)",
    family: "openai-compatible",
    icon: "i-lucide-orbit",
    defaultBaseUrl: "https://api.cohere.ai/compatibility/v1",
    keyless: false,
    docsUrl: "https://docs.cohere.com",
    category: "cloud",
    vendor: "Cohere",
    envHint: "COHERE_API_KEY",
    capabilities: ["chat", "streaming", "structured_json", "embeddings", "tools"],
    description: "Cohere Command and Embed models via OpenAI compatibility API.",
    maturity: "stable",
    isLocal: false
  },
  {
    key: "github_models",
    name: "GitHub Models",
    family: "openai-compatible",
    icon: "i-simple-icons-github",
    defaultBaseUrl: "https://models.inference.ai.azure.com",
    keyless: false,
    docsUrl: "https://docs.github.com/en/github-models",
    category: "gateway",
    vendor: "GitHub",
    aliases: ["github-models", "github"],
    envHint: "GITHUB_TOKEN",
    capabilities: ["chat", "streaming", "structured_json", "vision", "tools"],
    description: "GitHub Models catalog hosted on Azure AI inference.",
    maturity: "stable",
    isLocal: false
  },
  {
    key: "openrouter",
    name: "OpenRouter",
    family: "openai-compatible",
    icon: "i-simple-icons-openrouter",
    defaultBaseUrl: "https://openrouter.ai/api/v1",
    keyless: false,
    docsUrl: "https://openrouter.ai/docs/api-reference",
    category: "gateway",
    vendor: "OpenRouter",
    aliases: ["open-router", "open_router"],
    envHint: "OPENROUTER_API_KEY",
    capabilities: ["chat", "streaming", "structured_json", "reasoning", "vision", "tools"],
    description: "Unified multi-provider LLM router across 300+ hosted models.",
    maturity: "stable",
    featured: true,
    isLocal: false
  },
  {
    key: "nvidia",
    name: "NVIDIA NIM",
    family: "openai-compatible",
    icon: "i-simple-icons-nvidia",
    defaultBaseUrl: "https://integrate.api.nvidia.com/v1",
    keyless: false,
    docsUrl: "https://docs.api.nvidia.com/nim",
    category: "gateway",
    vendor: "NVIDIA",
    aliases: ["nvidia-nim", "nvidia_nim"],
    envHint: "NVIDIA_API_KEY",
    capabilities: ["chat", "streaming", "structured_json", "reasoning", "vision"],
    description: "NVIDIA NIM cloud and self-hosted inference catalog.",
    maturity: "stable",
    isLocal: false
  },
  {
    key: "amd_radeon",
    name: "AMD Radeon AI",
    family: "openai-compatible",
    icon: "i-simple-icons-amd",
    defaultBaseUrl: "https://developer.amd.com.cn/radeon/api/v1",
    keyless: false,
    docsUrl: "https://developer.amd.com.cn/radeon/api/v1",
    category: "gateway",
    vendor: "AMD",
    aliases: ["amd-radeon"],
    envHint: "AMD_API_KEY",
    capabilities: ["chat", "streaming"],
    description: "AMD Radeon AI OpenAI-compatible inference gateway.",
    maturity: "beta",
    isLocal: false
  },
  {
    key: "huggingface",
    name: "Hugging Face Router",
    family: "openai-compatible",
    icon: "i-lucide-boxes",
    defaultBaseUrl: "https://router.huggingface.co/v1",
    keyless: false,
    docsUrl: "https://huggingface.co/docs/inference-providers",
    category: "gateway",
    vendor: "Hugging Face",
    aliases: ["hf", "hugging-face"],
    envHint: "HF_TOKEN",
    capabilities: ["chat", "streaming", "structured_json", "embeddings"],
    description: "Hugging Face unified inference providers router.",
    maturity: "stable",
    isLocal: false
  },
  {
    key: "zhipu",
    name: "Zhipu AI",
    family: "openai-compatible",
    icon: "i-lucide-sparkles",
    defaultBaseUrl: "https://open.bigmodel.cn/api/paas/v4",
    keyless: false,
    docsUrl: "https://open.bigmodel.cn/dev/api",
    category: "cloud",
    vendor: "Zhipu AI",
    aliases: ["glm", "zhipuai"],
    envHint: "ZHIPU_API_KEY",
    capabilities: ["chat", "streaming", "structured_json", "reasoning", "vision"],
    description: "Zhipu GLM flagship and flash inference models.",
    maturity: "stable",
    isLocal: false
  },
  {
    key: "ollama",
    name: "Ollama (local)",
    family: "openai-compatible",
    icon: "i-simple-icons-ollama",
    defaultBaseUrl: "http://127.0.0.1:11434/v1",
    keyless: true,
    docsUrl: "https://github.com/ollama/ollama/blob/main/docs/api.md",
    category: "local",
    vendor: "Ollama",
    envHint: null,
    capabilities: ["chat", "streaming", "structured_json", "reasoning", "vision", "embeddings"],
    description: "Local Ollama runtime on port 11434 with OpenAI-compatible /v1 API.",
    maturity: "stable",
    featured: true,
    isLocal: true
  },
  {
    key: "lm_studio",
    name: "LM Studio (local)",
    family: "openai-compatible",
    icon: "i-lucide-cpu",
    defaultBaseUrl: "http://127.0.0.1:1234/v1",
    keyless: true,
    docsUrl: "https://lmstudio.ai/docs/api/openai-api",
    category: "local",
    vendor: "LM Studio",
    aliases: ["lmstudio", "lm-studio"],
    envHint: null,
    capabilities: ["chat", "streaming", "structured_json", "embeddings"],
    description: "Local LM Studio OpenAI-compatible inference server on port 1234.",
    maturity: "stable",
    isLocal: true
  },
  {
    key: "vllm",
    name: "vLLM / LocalAI (local)",
    family: "openai-compatible",
    icon: "i-lucide-server",
    defaultBaseUrl: "http://127.0.0.1:8000/v1",
    keyless: true,
    docsUrl: "https://docs.vllm.ai/en/latest/serving/openai_compatible_server.html",
    category: "local",
    vendor: "Self-Hosted",
    aliases: ["localai", "llama_cpp", "llama-cpp", "sglang"],
    envHint: null,
    capabilities: ["chat", "streaming", "structured_json", "tools"],
    description: "Self-hosted vLLM, LocalAI, SGLang, or llama.cpp OpenAI-compatible server.",
    maturity: "stable",
    isLocal: true
  },
  {
    key: "freellmapi",
    name: "FreeLLMAPI deployment",
    family: "openai-compatible",
    icon: "i-lucide-route",
    defaultBaseUrl: "http://127.0.0.1:31415/v1",
    keyless: true,
    docsUrl: null,
    category: "local",
    vendor: "FreeLLMAPI",
    aliases: ["freellmapi-local"],
    envHint: "FREELLMAPI_API_KEY",
    capabilities: ["chat", "streaming", "structured_json", "reasoning", "vision"],
    description: "Local or self-hosted FreeLLMAPI multi-account LLM gateway (default port 31415).",
    maturity: "stable",
    featured: true,
    isLocal: true
  },
  {
    key: "chrome_local",
    name: "Chrome Built-in AI (Gemini Nano - Local)",
    family: "chrome-local",
    icon: "i-simple-icons-googlechrome",
    defaultBaseUrl: null,
    keyless: true,
    docsUrl: "https://developer.chrome.com/docs/ai/built-in",
    category: "local",
    vendor: "Chrome",
    aliases: ["chrome-local", "gemini-nano"],
    envHint: null,
    capabilities: ["chat", "streaming", "structured_json"],
    description: "On-device Chrome Prompt / Translator / Summarizer APIs powered by Gemini Nano.",
    maturity: "stable",
    featured: true,
    isLocal: true
  },
  {
    key: "opencode",
    name: "OpenCode server",
    family: "openai-compatible",
    icon: "i-lucide-terminal",
    defaultBaseUrl: null,
    keyless: false,
    docsUrl: null,
    category: "gateway",
    vendor: "OpenCode",
    envHint: "OPENCODE_API_KEY",
    capabilities: ["chat", "streaming", "tools"],
    description: "OpenCode compatible inference server.",
    maturity: "beta",
    isLocal: false
  },
  {
    key: "custom_openai",
    name: "Custom (OpenAI-compatible)",
    family: "openai-compatible",
    icon: "i-lucide-plug",
    defaultBaseUrl: null,
    keyless: false,
    docsUrl: null,
    category: "custom",
    vendor: "Custom",
    aliases: ["custom-openai"],
    envHint: "CUSTOM_AI_API_KEY",
    capabilities: ["chat", "streaming", "structured_json"],
    description: "Custom HTTPS or loopback OpenAI-compatible AI endpoint.",
    maturity: "stable",
    isLocal: false
  },
  {
    key: "custom",
    name: "Custom endpoint",
    family: "openai-compatible",
    icon: "i-lucide-bot",
    defaultBaseUrl: null,
    keyless: false,
    docsUrl: null,
    category: "custom",
    vendor: "Custom",
    aliases: ["openai-compatible", "openai_compatible"],
    envHint: "CUSTOM_AI_API_KEY",
    capabilities: ["chat", "streaming", "structured_json"],
    description: "Generic fallback provider identity for custom endpoints.",
    maturity: "stable",
    isLocal: false
  }
];
var ALL_AI_PROVIDERS = [
  ...AI_PROVIDERS,
  ..._chunkQWOIQDK3cjs.TTS_PROVIDERS
];
var BY_KEY = new Map(ALL_AI_PROVIDERS.map((provider) => [provider.key, provider]));
var BY_ALIAS = /* @__PURE__ */ new Map();
for (const provider of ALL_AI_PROVIDERS) {
  BY_ALIAS.set(provider.key, provider.key);
  for (const alias of _nullishCoalesce(provider.aliases, () => ( []))) {
    const norm = alias.trim().toLowerCase();
    if (norm && !BY_KEY.has(norm) && !BY_ALIAS.has(norm)) {
      BY_ALIAS.set(norm, provider.key);
    }
  }
}
function providerInfo(key) {
  const resolved = resolveProviderKey(key);
  return resolved ? BY_KEY.get(resolved) : void 0;
}
function resolveProviderKey(raw) {
  const value = typeof raw === "string" ? raw.trim().toLowerCase() : "";
  if (!value) return null;
  if (BY_KEY.has(value)) return value;
  return _nullishCoalesce(BY_ALIAS.get(value), () => ( null));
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
function isLocalAIProvider(keyOrBaseUrl) {
  const info = providerInfo(keyOrBaseUrl);
  if (info) return Boolean(info.isLocal);
  if (typeof keyOrBaseUrl === "string") {
    return /^https?:\/\/(127\.0\.0\.1|localhost|\[::1\])(?::\d+)?(?:\/|$)/i.test(keyOrBaseUrl.trim());
  }
  return false;
}
function filterAIProviders(options = {}) {
  const q = typeof options.query === "string" ? options.query.trim().toLowerCase() : "";
  const includeTts = _nullishCoalesce(options.includeTts, () => ( options.category === "tts"));
  const pool = includeTts ? ALL_AI_PROVIDERS : AI_PROVIDERS;
  return pool.filter((p) => {
    if (options.category && p.category !== options.category) return false;
    if (options.keyless !== void 0 && p.keyless !== options.keyless) return false;
    if (options.isLocal !== void 0 && Boolean(p.isLocal) !== options.isLocal) return false;
    if (options.capability && !(_nullishCoalesce(p.capabilities, () => ( []))).includes(options.capability)) return false;
    if (!q) return true;
    return p.key.toLowerCase().includes(q) || p.name.toLowerCase().includes(q) || (_nullishCoalesce(p.vendor, () => ( ""))).toLowerCase().includes(q) || (_nullishCoalesce(p.description, () => ( ""))).toLowerCase().includes(q) || (_nullishCoalesce(p.aliases, () => ( []))).some((a) => a.toLowerCase().includes(q)) || (_nullishCoalesce(p.capabilities, () => ( []))).some((c) => c.toLowerCase().includes(q));
  });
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













exports.AI_PROVIDERS = AI_PROVIDERS; exports.ALL_AI_PROVIDERS = ALL_AI_PROVIDERS; exports.providerInfo = providerInfo; exports.resolveProviderKey = resolveProviderKey; exports.catalogProviderKey = catalogProviderKey; exports.providerDisplayName = providerDisplayName; exports.providerIconFor = providerIconFor; exports.isLocalAIProvider = isLocalAIProvider; exports.filterAIProviders = filterAIProviders; exports.createUnsupportedUsageProvider = createUnsupportedUsageProvider; exports.mapUsageHttpError = mapUsageHttpError;
//# sourceMappingURL=chunk-TKO5D7V3.cjs.map