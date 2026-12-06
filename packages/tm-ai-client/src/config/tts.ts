import type { AIProviderInfo } from './providers'

export type TTSProtocolKind =
  | 'openai-speech'
  | 'cit-voice-studio'
  | 'cosyvoice'
  | 'gpt-sovits'
  | 'coqui-tts'

export interface TTSDeploymentGuide {
  repoUrl: string
  defaultFolderName: string
  cloneCommands: readonly string[]
  installCommands: readonly string[]
  updateCommands: readonly string[]
  startCommands: readonly string[]
  dockerCommand?: string
  connectNotes: string
}

export interface TTSProviderInfo extends AIProviderInfo {
  category: 'tts'
  ttsProtocol: TTSProtocolKind
  repoUrl: string
  defaultPort: number
  healthPath: string
  speechPath: string
  voicesPath?: string
  supportsVoiceCloning: boolean
  supportsStreaming: boolean
  deploymentGuide: TTSDeploymentGuide
}

/**
 * Pure declarative catalog of local/self-hosted TTS repositories.
 * Contains structured clone/install/update/start/connect instructions and HTTP
 * metadata — intentionally contains no `child_process` or filesystem execution
 * so `@tuanmjnh/tm-ai-client` remains safe in browsers and Edge runtimes.
 */
export const TTS_PROVIDERS: readonly TTSProviderInfo[] = [
  {
    key: 'voice_studio',
    name: 'VoiceStudio (Local TTS / Cloning / Dubbing)',
    family: 'openai-compatible',
    icon: 'i-lucide-audio-waveform',
    defaultBaseUrl: 'http://127.0.0.1:3900/v1',
    keyless: true,
    docsUrl: 'https://github.com/debpalash/VoiceStudio',
    category: 'tts',
    vendor: 'VoiceStudio',
    aliases: ['voicestudio', 'voice-studio', 'omnivoice'],
    envHint: 'OMNIVOICE_API_KEY',
    capabilities: ['tts', 'audio', 'streaming', 'voice_cloning', 'dubbing', 'transcription'],
    description: 'All-in-one local AI voice studio on port 3900 with OpenAI-compatible /v1/audio/speech and voice cloning.',
    maturity: 'stable',
    featured: true,
    isLocal: true,
    ttsProtocol: 'openai-speech',
    repoUrl: 'https://github.com/debpalash/VoiceStudio',
    defaultPort: 3900,
    healthPath: '/health',
    speechPath: '/v1/audio/speech',
    supportsVoiceCloning: true,
    supportsStreaming: true,
    deploymentGuide: {
      repoUrl: 'https://github.com/debpalash/VoiceStudio',
      defaultFolderName: 'VoiceStudio',
      cloneCommands: ['git clone https://github.com/debpalash/VoiceStudio.git'],
      installCommands: [
        'cd VoiceStudio',
        'uv sync',
        'bun install'
      ],
      updateCommands: [
        'git pull',
        'uv sync && bun install'
      ],
      startCommands: [
        'docker run -d --name omnivoice -p 127.0.0.1:3900:3900 -v omnivoice-data:/app/omnivoice_data ghcr.io/debpalash/voicestudio:stable'
      ],
      dockerCommand: 'docker run -d --name omnivoice -p 127.0.0.1:3900:3900 -v omnivoice-data:/app/omnivoice_data ghcr.io/debpalash/voicestudio:stable',
      connectNotes: 'Kết nối qua http://127.0.0.1:3900/v1 (hỗ trợ /v1/audio/speech và /health). Nếu bật OMNIVOICE_API_KEY trong Docker, nhập Bearer key tương ứng.'
    }
  },
  {
    key: 'cit_voice_studio',
    name: 'CIT Voice Studio (Local TTS)',
    family: 'openai-compatible',
    icon: 'i-lucide-volume-2',
    defaultBaseUrl: 'http://127.0.0.1:8001',
    keyless: true,
    docsUrl: 'https://github.com/Cuongyd196/cit-voice-studio',
    category: 'tts',
    vendor: 'CIT Voice Studio',
    aliases: ['cit-voice-studio', 'cit_voice'],
    envHint: 'CIT_VOICE_API_KEY',
    capabilities: ['tts', 'audio', 'streaming', 'voice_cloning', 'subtitle_dubbing'],
    description: 'Vietnamese & multilingual local TTS studio on port 8001 with VieNeu-TTS, Supertonic, Kokoro, and SRT dubbing.',
    maturity: 'stable',
    featured: true,
    isLocal: true,
    ttsProtocol: 'cit-voice-studio',
    repoUrl: 'https://github.com/Cuongyd196/cit-voice-studio',
    defaultPort: 8001,
    healthPath: '/health',
    speechPath: '/api/tts/generate',
    supportsVoiceCloning: true,
    supportsStreaming: true,
    deploymentGuide: {
      repoUrl: 'https://github.com/Cuongyd196/cit-voice-studio',
      defaultFolderName: 'cit-voice-studio',
      cloneCommands: ['git clone https://github.com/Cuongyd196/cit-voice-studio.git'],
      installCommands: [
        'cd cit-voice-studio',
        'uv sync --frozen --group desktop'
      ],
      updateCommands: [
        'git pull && uv sync --frozen --group desktop',
        '.\\update.bat'
      ],
      startCommands: [
        '.\\run_desktop_app.bat',
        '.\\run_stream.bat'
      ],
      connectNotes: 'API mặc định chạy tại http://127.0.0.1:8001 (/health, /api/tts/generate, /docs). Nếu bật LAN remote access, truyền header X-API-Key.'
    }
  },
  {
    key: 'vieneu_tts',
    name: 'VieNeu-TTS (Local Vietnamese TTS)',
    family: 'openai-compatible',
    icon: 'i-lucide-mic',
    defaultBaseUrl: 'http://127.0.0.1:8000/v1',
    keyless: true,
    docsUrl: 'https://github.com/pnnbao97/VieNeu-TTS',
    category: 'tts',
    vendor: 'VieNeu-TTS',
    aliases: ['vieneu-tts', 'vieneu'],
    envHint: 'VIENEU_API_KEY',
    capabilities: ['tts', 'audio', 'streaming', 'voice_cloning'],
    description: 'Low-latency Vietnamese & English streaming TTS exposing OpenAI-compatible POST /v1/audio/speech on port 8000.',
    maturity: 'stable',
    featured: true,
    isLocal: true,
    ttsProtocol: 'openai-speech',
    repoUrl: 'https://github.com/pnnbao97/VieNeu-TTS',
    defaultPort: 8000,
    healthPath: '/v1/voices',
    speechPath: '/v1/audio/speech',
    voicesPath: '/v1/voices',
    supportsVoiceCloning: true,
    supportsStreaming: true,
    deploymentGuide: {
      repoUrl: 'https://github.com/pnnbao97/VieNeu-TTS',
      defaultFolderName: 'VieNeu-TTS',
      cloneCommands: ['git clone https://github.com/pnnbao97/VieNeu-TTS.git'],
      installCommands: [
        'cd VieNeu-TTS',
        'uv sync',
        'uv sync --extra cuda'
      ],
      updateCommands: [
        'git pull',
        'uv sync'
      ],
      startCommands: [
        'uv run python -m apps.openai_speech',
        'VIENEU_BACKEND=onnx uv run python -m apps.openai_speech'
      ],
      connectNotes: 'Kết nối thẳng như OpenAI Speech tại http://127.0.0.1:8000/v1 (/v1/audio/speech, /v1/voices). WebUI Gradio mặc định ở port 7860.'
    }
  },
  {
    key: 'kokoro_fastapi',
    name: 'Kokoro FastAPI (Local TTS)',
    family: 'openai-compatible',
    icon: 'i-lucide-volume-2',
    defaultBaseUrl: 'http://127.0.0.1:8880/v1',
    keyless: true,
    docsUrl: 'https://github.com/remsky/Kokoro-FastAPI',
    category: 'tts',
    vendor: 'Kokoro-FastAPI',
    aliases: ['kokoro-fastapi', 'kokoro'],
    envHint: null,
    capabilities: ['tts', 'audio', 'streaming'],
    description: 'Dockerized/Python Kokoro-82M neural TTS server on port 8880 exposing OpenAI /v1/audio/speech and /v1/models.',
    maturity: 'stable',
    featured: true,
    isLocal: true,
    ttsProtocol: 'openai-speech',
    repoUrl: 'https://github.com/remsky/Kokoro-FastAPI',
    defaultPort: 8880,
    healthPath: '/v1/models',
    speechPath: '/v1/audio/speech',
    voicesPath: '/v1/audio/voices',
    supportsVoiceCloning: false,
    supportsStreaming: true,
    deploymentGuide: {
      repoUrl: 'https://github.com/remsky/Kokoro-FastAPI',
      defaultFolderName: 'Kokoro-FastAPI',
      cloneCommands: ['git clone https://github.com/remsky/Kokoro-FastAPI.git'],
      installCommands: [
        'cd Kokoro-FastAPI',
        'uv pip install -e ".[cpu]"',
        'uv run --no-sync python docker/scripts/download_model.py --output api/src/models/v1_0'
      ],
      updateCommands: [
        'git pull',
        'uv sync'
      ],
      startCommands: [
        '.\\start-cpu.ps1',
        '.\\start-gpu.ps1'
      ],
      dockerCommand: 'docker run -p 8880:8880 ghcr.io/remsky/kokoro-fastapi-cpu:latest',
      connectNotes: 'Kết nối qua http://127.0.0.1:8880/v1 (tương thích OpenAI /v1/models, /v1/audio/voices, /v1/audio/speech), không cần API key.'
    }
  },
  {
    key: 'cosyvoice',
    name: 'CosyVoice (FastAPI Local TTS)',
    family: 'openai-compatible',
    icon: 'i-lucide-sparkles',
    defaultBaseUrl: 'http://127.0.0.1:50000',
    keyless: true,
    docsUrl: 'https://github.com/QwenAudio/CosyVoice',
    category: 'tts',
    vendor: 'FunAudioLLM / QwenAudio',
    aliases: ['cosy-voice', 'cosyvoice2'],
    envHint: null,
    capabilities: ['tts', 'audio', 'streaming', 'voice_cloning', 'zero_shot', 'cross_lingual'],
    description: 'FunAudioLLM CosyVoice FastAPI inference server on port 50000 supporting SFT, zero-shot cloning, and instruct TTS.',
    maturity: 'stable',
    isLocal: true,
    ttsProtocol: 'cosyvoice',
    repoUrl: 'https://github.com/QwenAudio/CosyVoice',
    defaultPort: 50000,
    healthPath: '/docs',
    speechPath: '/inference_sft',
    supportsVoiceCloning: true,
    supportsStreaming: true,
    deploymentGuide: {
      repoUrl: 'https://github.com/QwenAudio/CosyVoice',
      defaultFolderName: 'CosyVoice',
      cloneCommands: ['git clone --recursive https://github.com/QwenAudio/CosyVoice.git'],
      installCommands: [
        'cd CosyVoice',
        'pip install -r requirements.txt'
      ],
      updateCommands: [
        'git pull && git submodule update --init --recursive',
        'pip install -r requirements.txt'
      ],
      startCommands: [
        'python runtime/python/fastapi/server.py --port 50000 --model_dir iic/CosyVoice-300M'
      ],
      connectNotes: 'Dùng endpoint riêng của CosyVoice tại http://127.0.0.1:50000 (/inference_sft, /inference_zero_shot, /inference_cross_lingual, /inference_instruct) với form-data.'
    }
  },
  {
    key: 'gpt_sovits',
    name: 'GPT-SoVITS (Local Voice Cloning API v2)',
    family: 'openai-compatible',
    icon: 'i-lucide-waves',
    defaultBaseUrl: 'http://127.0.0.1:9880',
    keyless: true,
    docsUrl: 'https://github.com/bilibili/GPT-SoVITS',
    category: 'tts',
    vendor: 'GPT-SoVITS',
    aliases: ['gpt-sovits', 'gptsovits'],
    envHint: null,
    capabilities: ['tts', 'audio', 'streaming', 'voice_cloning', 'zero_shot'],
    description: 'Few-shot voice cloning & streaming TTS FastAPI v2 server (`api_v2.py`) listening on port 9880.',
    maturity: 'stable',
    isLocal: true,
    ttsProtocol: 'gpt-sovits',
    repoUrl: 'https://github.com/bilibili/GPT-SoVITS',
    defaultPort: 9880,
    healthPath: '/docs',
    speechPath: '/tts',
    supportsVoiceCloning: true,
    supportsStreaming: true,
    deploymentGuide: {
      repoUrl: 'https://github.com/bilibili/GPT-SoVITS',
      defaultFolderName: 'GPT-SoVITS',
      cloneCommands: ['git clone https://github.com/bilibili/GPT-SoVITS.git'],
      installCommands: [
        'cd GPT-SoVITS',
        '.\\install.ps1',
        'pip install -r requirements.txt'
      ],
      updateCommands: [
        'git pull',
        'pip install -r requirements.txt'
      ],
      startCommands: [
        'python api_v2.py -a 127.0.0.1 -p 9880 -c GPT_SoVITS/configs/tts_infer.yaml'
      ],
      connectNotes: 'Chạy api_v2.py tại http://127.0.0.1:9880; gọi GET/POST /tts kèm text, text_lang, ref_audio_path, prompt_lang (hoặc đổi weights qua /set_gpt_weights).'
    }
  },
  {
    key: 'coqui_tts',
    name: 'Coqui TTS (Local Flask Server)',
    family: 'openai-compatible',
    icon: 'i-lucide-speaker',
    defaultBaseUrl: 'http://127.0.0.1:5002',
    keyless: true,
    docsUrl: 'https://github.com/coqui-ai/TTS',
    category: 'tts',
    vendor: 'Coqui AI',
    aliases: ['coqui-tts', 'coqui', 'tts'],
    envHint: null,
    capabilities: ['tts', 'audio', 'voice_cloning'],
    description: 'Coqui TTS local server (`tts-server`) on port 5002 serving XTTS-v2, VITS, and multilingual models at /api/tts.',
    maturity: 'stable',
    isLocal: true,
    ttsProtocol: 'coqui-tts',
    repoUrl: 'https://github.com/coqui-ai/TTS',
    defaultPort: 5002,
    healthPath: '/',
    speechPath: '/api/tts',
    supportsVoiceCloning: true,
    supportsStreaming: false,
    deploymentGuide: {
      repoUrl: 'https://github.com/coqui-ai/TTS',
      defaultFolderName: 'TTS',
      cloneCommands: ['git clone https://github.com/coqui-ai/TTS.git'],
      installCommands: [
        'cd TTS',
        'pip install -e .'
      ],
      updateCommands: [
        'git pull',
        'pip install -e .'
      ],
      startCommands: [
        'python -m TTS.server.server --port 5002'
      ],
      dockerCommand: 'docker run --rm -it -p 5002:5002 --entrypoint /bin/bash ghcr.io/coqui-ai/tts-cpu',
      connectNotes: 'Server mặc định nghe tại http://127.0.0.1:5002, endpoint tổng hợp giọng nói là GET/POST /api/tts?text=...'
    }
  }
]

const TTS_BY_KEY = new Map(TTS_PROVIDERS.map(p => [p.key, p]))
const TTS_BY_ALIAS = new Map<string, string>()
for (const p of TTS_PROVIDERS) {
  TTS_BY_ALIAS.set(p.key, p.key)
  for (const alias of p.aliases ?? []) {
    const norm = alias.trim().toLowerCase()
    if (norm && !TTS_BY_KEY.has(norm) && !TTS_BY_ALIAS.has(norm)) {
      TTS_BY_ALIAS.set(norm, p.key)
    }
  }
}

export function findTTSProvider(idOrAlias: unknown): TTSProviderInfo | undefined {
  const norm = typeof idOrAlias === 'string' ? idOrAlias.trim().toLowerCase() : ''
  if (!norm) return undefined
  const key = TTS_BY_KEY.has(norm) ? norm : TTS_BY_ALIAS.get(norm)
  return key ? TTS_BY_KEY.get(key) : undefined
}

export interface TTSProviderFilterOptions {
  protocol?: TTSProtocolKind
  supportsVoiceCloning?: boolean
  supportsStreaming?: boolean
  openAICompatibleOnly?: boolean
  query?: string
}

export function filterTTSProviders(options: TTSProviderFilterOptions = {}): TTSProviderInfo[] {
  const q = typeof options.query === 'string' ? options.query.trim().toLowerCase() : ''
  return TTS_PROVIDERS.filter(p => {
    if (options.protocol && p.ttsProtocol !== options.protocol) return false
    if (options.openAICompatibleOnly && p.ttsProtocol !== 'openai-speech') return false
    if (options.supportsVoiceCloning !== undefined && p.supportsVoiceCloning !== options.supportsVoiceCloning) return false
    if (options.supportsStreaming !== undefined && p.supportsStreaming !== options.supportsStreaming) return false
    if (!q) return true
    return (
      p.key.toLowerCase().includes(q) ||
      p.name.toLowerCase().includes(q) ||
      (p.vendor ?? '').toLowerCase().includes(q) ||
      (p.description ?? '').toLowerCase().includes(q) ||
      p.ttsProtocol.toLowerCase().includes(q) ||
      (p.aliases ?? []).some(a => a.toLowerCase().includes(q))
    )
  })
}

export function renderTTSSetupGuideMarkdown(
  idOrAlias: string,
  options: { baseDir?: string } = {}
): string | null {
  const provider = findTTSProvider(idOrAlias)
  if (!provider) return null
  const g = provider.deploymentGuide
  const rootDir = options.baseDir?.trim()
  const lines: string[] = [
    `# ${provider.name}`,
    '',
    `- Repository: ${g.repoUrl}`,
    `- Endpoint mặc định: \`${provider.defaultBaseUrl}\` (Port \`${provider.defaultPort}\`)`,
    `- Protocol: \`${provider.ttsProtocol}\` (\`${provider.speechPath}\`)`,
    '',
    '## 1. Tải & cài đặt',
    '```sh',
    ...(rootDir ? [`cd "${rootDir}"`] : []),
    ...g.cloneCommands,
    ...g.installCommands,
    '```',
    '',
    '## 2. Cập nhật',
    '```sh',
    `cd "${rootDir ? `${rootDir}/${g.defaultFolderName}` : g.defaultFolderName}"`,
    ...g.updateCommands,
    '```',
    '',
    '## 3. Chạy server',
    '```sh',
    ...g.startCommands,
    ...(g.dockerCommand ? ['# Hoặc chạy bằng Docker:', g.dockerCommand] : []),
    '```',
    '',
    '## 4. Kết nối từ app',
    g.connectNotes
  ]
  return lines.join('\n')
}

export interface TTSServerProbeResult {
  ok: boolean
  providerKey: string
  protocol: TTSProtocolKind
  baseUrl: string
  probeUrl: string
  statusCode?: number
  latencyMs: number
  error?: string
}

/**
 * Pure fetch reachability probe for a local/remote TTS server.
 * Normalizes trailing slashes or `/v1` suffix when probing the preset health path.
 */
export async function probeTTSServer(input: {
  provider: string
  baseUrl?: string
  apiKey?: string
  timeoutMs?: number
  fetchImpl?: typeof fetch
}): Promise<TTSServerProbeResult> {
  const preset = findTTSProvider(input.provider)
  const protocol: TTSProtocolKind = preset?.ttsProtocol ?? 'openai-speech'
  const rawBase = (input.baseUrl ?? preset?.defaultBaseUrl ?? '').trim().replace(/\/+$/, '')
  const started = Date.now()

  if (!rawBase) {
    return {
      ok: false,
      providerKey: preset?.key ?? input.provider,
      protocol,
      baseUrl: '',
      probeUrl: '',
      latencyMs: 0,
      error: 'Missing baseUrl for TTS server'
    }
  }

  const rootBase = rawBase.replace(/\/v1$/i, '')
  const healthPath = preset?.healthPath ?? '/v1/models'
  const probeUrl = healthPath.startsWith('/v1') ? `${rootBase}${healthPath}` : `${rootBase}${healthPath}`

  const headers: Record<string, string> = {}
  if (input.apiKey?.trim()) {
    if (protocol === 'cit-voice-studio') {
      headers['X-API-Key'] = input.apiKey.trim()
    } else {
      headers.authorization = `Bearer ${input.apiKey.trim()}`
    }
  }

  const fetchImpl = input.fetchImpl ?? globalThis.fetch
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), input.timeoutMs ?? 5000)

  try {
    const res = await fetchImpl(probeUrl, {
      method: 'GET',
      headers,
      signal: controller.signal
    })
    return {
      ok: res.ok,
      providerKey: preset?.key ?? input.provider,
      protocol,
      baseUrl: rawBase,
      probeUrl,
      statusCode: res.status,
      latencyMs: Date.now() - started,
      ...(res.ok ? {} : { error: `HTTP ${res.status}` })
    }
  } catch (err) {
    return {
      ok: false,
      providerKey: preset?.key ?? input.provider,
      protocol,
      baseUrl: rawBase,
      probeUrl,
      latencyMs: Date.now() - started,
      error: err instanceof Error ? err.message : String(err)
    }
  } finally {
    clearTimeout(timeout)
  }
}
