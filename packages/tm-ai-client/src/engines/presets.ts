import type { ManagedEngineManifest, ManagedEngineUvBinary } from './types'

/** Pinned `uv` Windows CLI archive verified by SHA-256 (matching tm-studio baseline). */
export const PINNED_UV_WIN32_X64: ManagedEngineUvBinary = {
  version: '0.13.7',
  url: 'https://github.com/astral-sh/uv/releases/download/0.13.7/uv-x86_64-pc-windows-msvc.zip',
  sha256: '0cdc5b38fe5a8168ed6a25814f5ba43c21d313dd3187314fccb37b7cec46e021',
  size: 15_236_317
}

/**
 * Ready-to-use manifests for all 7 local TTS repositories.
 * Pinned commits and checksums for `cit_voice_studio` and `vieneu_tts` match
 * `tm-studio`'s verified desktop sidecars so existing apps can reuse this module directly.
 */
export const MANAGED_TTS_ENGINE_MANIFESTS: readonly ManagedEngineManifest[] = [
  {
    id: 'cit_voice_studio',
    name: 'CIT Voice Studio (Local TTS)',
    dirName: 'cit',
    installStrategy: 'archive-uv',
    ttsProtocol: 'cit-voice-studio',
    platforms: ['win32'],
    estimatedBytes: 900 * 1024 * 1024,
    portRange: { start: 8001, end: 8010 },
    healthPath: '/health',
    healthTimeoutMs: 240_000,
    sourceArchive: {
      repo: 'Cuongyd196/cit-voice-studio',
      commit: '6fc8d14985b157a629392faa83c8db418d2af5ab',
      url: 'https://codeload.github.com/Cuongyd196/cit-voice-studio/zip/6fc8d14985b157a629392faa83c8db418d2af5ab',
      sha256: '98df47b1281b5507932ab9a1a22a13593cbcc623b161bd7b0c2c340f6bb414a3',
      size: 3_524_163,
      extractedPrefix: 'cit-voice-studio-'
    },
    gitSource: {
      repoUrl: 'https://github.com/Cuongyd196/cit-voice-studio.git'
    },
    uvBinary: PINNED_UV_WIN32_X64,
    uvSyncArgs: ['sync', '--frozen', '--no-progress'],
    preflightPythonCheck: {
      code: 'from apps.runtime_paths import missing_vcredist; print(",".join(missing_vcredist()))',
      label: 'Checking Visual C++ runtime',
      errorPrefix: 'Missing Microsoft Visual C++ Redistributable'
    },
    modelSyncScript: {
      args: ['scripts/fetch_models.py'],
      label: 'Downloading CIT Voice Studio models'
    },
    entrypointCheckPath: 'apps/web_stream.py',
    startArgs: ['-m', 'apps.web_stream']
  },
  {
    id: 'vieneu_tts',
    name: 'VieNeu-TTS (Local OpenAI Speech)',
    dirName: 'vieneu',
    installStrategy: 'archive-uv',
    ttsProtocol: 'openai-speech',
    platforms: ['win32'],
    estimatedBytes: 1500 * 1024 * 1024,
    portRange: { start: 8000, end: 8010 },
    healthPath: '/health',
    healthTimeoutMs: 240_000,
    sourceArchive: {
      repo: 'pnnbao97/VieNeu-TTS',
      commit: '512de867d49b883d50cc47989c445d070f62362f',
      url: 'https://codeload.github.com/pnnbao97/VieNeu-TTS/zip/512de867d49b883d50cc47989c445d070f62362f',
      sha256: '4610a0190b3c132a78b18fe637e4bf18943950819e899d8d190941efaf3113c7',
      size: 3_117_785,
      extractedPrefix: 'VieNeu-TTS-'
    },
    gitSource: {
      repoUrl: 'https://github.com/pnnbao97/VieNeu-TTS.git'
    },
    uvBinary: PINNED_UV_WIN32_X64,
    uvSyncArgs: ['sync', '--frozen', '--no-progress'],
    entrypointCheckPath: 'apps/openai_speech.py',
    startArgs: ['-m', 'apps.openai_speech']
  },
  {
    id: 'kokoro_fastapi',
    name: 'Kokoro FastAPI (Local TTS)',
    dirName: 'kokoro-fastapi',
    installStrategy: 'git-uv',
    ttsProtocol: 'openai-speech',
    estimatedBytes: 1200 * 1024 * 1024,
    portRange: { start: 8880, end: 8890 },
    healthPath: '/v1/models',
    healthTimeoutMs: 240_000,
    gitSource: {
      repoUrl: 'https://github.com/remsky/Kokoro-FastAPI.git'
    },
    uvSyncArgs: ['pip', 'install', '-e', '.[cpu]'],
    modelSyncScript: {
      args: ['docker/scripts/download_model.py', '--output', 'api/src/models/v1_0'],
      label: 'Downloading Kokoro-82M voice & model weights'
    },
    entrypointCheckPath: 'api/src/main.py',
    startArgs: ({ port }) => ['-m', 'uvicorn', 'api.src.main:app', '--host', '127.0.0.1', '--port', String(port)],
    extraEnv: ({ paths }) => ({
      PROJECT_ROOT: paths.src,
      PYTHONPATH: `${paths.src};${paths.src}/api`,
      MODEL_DIR: 'src/models',
      VOICES_DIR: 'src/voices/v1_0',
      USE_GPU: 'false'
    })
  },
  {
    id: 'voice_studio',
    name: 'VoiceStudio (Local AI Voice Studio)',
    dirName: 'voicestudio',
    installStrategy: 'git-uv',
    ttsProtocol: 'openai-speech',
    estimatedBytes: 2000 * 1024 * 1024,
    portRange: { start: 3900, end: 3910 },
    healthPath: '/health',
    healthTimeoutMs: 240_000,
    gitSource: {
      repoUrl: 'https://github.com/debpalash/VoiceStudio.git'
    },
    uvSyncArgs: ['sync', '--no-progress'],
    entrypointCheckPath: 'backend/main.py',
    startArgs: ({ port, paths }) => ['-m', 'uvicorn', 'main:app', '--host', '127.0.0.1', '--port', String(port), '--app-dir', `${paths.src}/backend`],
    extraEnv: ({ paths }) => ({
      OMNIVOICE_BIND_HOST: '127.0.0.1',
      OMNIVOICE_DATA_DIR: paths.models
    })
  },
  {
    id: 'cosyvoice',
    name: 'CosyVoice (FastAPI Local TTS)',
    dirName: 'cosyvoice',
    installStrategy: 'git-pip',
    ttsProtocol: 'cosyvoice',
    estimatedBytes: 3500 * 1024 * 1024,
    portRange: { start: 50000, end: 50010 },
    healthPath: '/docs',
    healthTimeoutMs: 240_000,
    gitSource: {
      repoUrl: 'https://github.com/QwenAudio/CosyVoice.git',
      recursive: true
    },
    pipInstallArgs: ['install', '-r', 'requirements.txt'],
    entrypointCheckPath: 'runtime/python/fastapi/server.py',
    startArgs: ({ port, paths }) => [
      'runtime/python/fastapi/server.py',
      '--port',
      String(port),
      '--model_dir',
      `${paths.models}/CosyVoice-300M`
    ]
  },
  {
    id: 'gpt_sovits',
    name: 'GPT-SoVITS (API v2)',
    dirName: 'gpt-sovits',
    installStrategy: 'git-pip',
    ttsProtocol: 'gpt-sovits',
    estimatedBytes: 4000 * 1024 * 1024,
    portRange: { start: 9880, end: 9890 },
    healthPath: '/docs',
    healthTimeoutMs: 240_000,
    gitSource: {
      repoUrl: 'https://github.com/bilibili/GPT-SoVITS.git'
    },
    pipInstallArgs: ['install', '-r', 'requirements.txt'],
    entrypointCheckPath: 'api_v2.py',
    startArgs: ({ port }) => ['api_v2.py', '-a', '127.0.0.1', '-p', String(port), '-c', 'GPT_SoVITS/configs/tts_infer.yaml']
  },
  {
    id: 'coqui_tts',
    name: 'Coqui TTS (Local Server)',
    dirName: 'coqui-tts',
    installStrategy: 'git-pip',
    ttsProtocol: 'coqui-tts',
    estimatedBytes: 1800 * 1024 * 1024,
    portRange: { start: 5002, end: 5012 },
    healthPath: '/',
    healthTimeoutMs: 240_000,
    gitSource: {
      repoUrl: 'https://github.com/coqui-ai/TTS.git'
    },
    pipInstallArgs: ['install', '-e', '.'],
    entrypointCheckPath: 'TTS/server/server.py',
    startArgs: ({ port }) => ['-m', 'TTS.server.server', '--port', String(port)]
  }
]

const MANIFEST_BY_ID = new Map(MANAGED_TTS_ENGINE_MANIFESTS.map(m => [m.id, m]))

const MANIFEST_ALIASES: Record<string, string> = {
  cit: 'cit_voice_studio',
  'cit-voice-studio': 'cit_voice_studio',
  vieneu: 'vieneu_tts',
  'vieneu-tts': 'vieneu_tts',
  kokoro: 'kokoro_fastapi',
  'kokoro-fastapi': 'kokoro_fastapi',
  voicestudio: 'voice_studio',
  'voice-studio': 'voice_studio',
  omnivoice: 'voice_studio',
  'cosy-voice': 'cosyvoice',
  'gpt-sovits': 'gpt_sovits',
  gptsovits: 'gpt_sovits',
  'coqui-tts': 'coqui_tts',
  coqui: 'coqui_tts',
  tts: 'coqui_tts'
}

export function listManagedEngineManifests(): readonly ManagedEngineManifest[] {
  return MANAGED_TTS_ENGINE_MANIFESTS
}

export function findManagedEngineManifest(idOrAlias: string): ManagedEngineManifest | undefined {
  const norm = String(idOrAlias || '').trim().toLowerCase()
  if (!norm) return undefined
  const key = MANIFEST_BY_ID.has(norm) ? norm : MANIFEST_ALIASES[norm]
  return key ? MANIFEST_BY_ID.get(key) : undefined
}
