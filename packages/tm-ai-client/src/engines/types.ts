import type { ChildProcess } from 'node:child_process'
import type { TTSProtocolKind } from '../config/tts'

export type ManagedEnginePhase =
  | 'idle'
  | 'downloading'
  | 'packages'
  | 'models'
  | 'updating'
  | 'installed'
  | 'starting'
  | 'running'
  | 'stopping'
  | 'stopped'
  | 'error'

export type ManagedEngineInstallStrategy = 'archive-uv' | 'git-uv' | 'git-pip'

export interface ManagedEngineProgress {
  received: number
  total: number
  percent: number | null
  detail?: string
}

export interface ManagedEnginePaths {
  dir: string
  src: string
  venv: string
  pythonDir: string
  cache: string
  models: string
  uv: string
  stateFile: string
  logFile: string
}

export interface ManagedEngineArchiveSource {
  repo: string
  commit: string
  url: string
  sha256: string
  size: number
  extractedPrefix?: string
}

export interface ManagedEngineGitSource {
  repoUrl: string
  branch?: string
  recursive?: boolean
}

export interface ManagedEngineUvBinary {
  version: string
  url: string
  sha256: string
  size: number
}

export interface ManagedEngineManifest {
  id: string
  name: string
  dirName: string
  installStrategy: ManagedEngineInstallStrategy
  ttsProtocol?: TTSProtocolKind
  platforms?: readonly NodeJS.Platform[]
  estimatedBytes?: number
  portRange: {
    start: number
    end: number
  }
  healthPath: string
  healthTimeoutMs?: number
  sourceArchive?: ManagedEngineArchiveSource
  gitSource?: ManagedEngineGitSource
  uvBinary?: ManagedEngineUvBinary
  uvSyncArgs?: readonly string[]
  pipInstallArgs?: readonly string[]
  modelSyncScript?: {
    args: readonly string[]
    label?: string
  }
  preflightPythonCheck?: {
    code: string
    label?: string
    errorPrefix?: string
  }
  entrypointCheckPath: string | readonly string[]
  startArgs: readonly string[] | ((ctx: { port: number; paths: ManagedEnginePaths }) => readonly string[])
  extraEnv?: (ctx: { port: number; paths: ManagedEnginePaths }) => Record<string, string>
  modelsEnvVar?: string
}

export interface ManagedEnginePersistedState {
  id: string
  commit?: string
  uvVersion?: string
  installStrategy: ManagedEngineInstallStrategy
  installedAt: string
  updatedAt?: string
}

export interface ManagedEngineStatus {
  id: string
  name: string
  platform: NodeJS.Platform
  dir: string
  installed: boolean
  phase: ManagedEnginePhase
  origin: string
  port: number | null
  error: string
  progress: ManagedEngineProgress | null
  running: boolean
  estimatedBytes?: number
  commit?: string
  installStrategy: ManagedEngineInstallStrategy
}

export interface ManagedEngineUpdateResult {
  updated: boolean
  reason?: 'already_up_to_date' | 'restarted' | 'updated'
  status: ManagedEngineStatus
}

export interface ManagedEngineHealthResult {
  ok: boolean
  origin: string
  statusCode?: number
  latencyMs: number
  error?: string
}

export interface RunStepOptions {
  cwd?: string
  env?: Record<string, string | undefined>
  label?: string
  timeoutMs?: number
}

export interface ManagedEngineOptions {
  baseDir: string
  platform?: NodeJS.Platform
  env?: Record<string, string | undefined>
  fetchImpl?: typeof fetch
  downloadFile?: (
    url: string,
    destination: string,
    onProgress: (received: number, total: number) => void
  ) => Promise<string>
  extractZip?: (zipFile: string, destination: string) => Promise<void>
  runCommand?: (command: string, args: readonly string[], step: RunStepOptions) => Promise<string>
  spawnProcess?: (
    command: string,
    args: readonly string[],
    opts: { cwd: string; env: Record<string, string | undefined> }
  ) => ChildProcess
  waitForHealth?: (origin: string) => Promise<void>
  probePort?: (port: number) => Promise<boolean>
}

export interface ManagedEngineController {
  readonly id: string
  readonly manifest: ManagedEngineManifest
  readonly paths: ManagedEnginePaths
  status(): ManagedEngineStatus
  install(): Promise<ManagedEngineStatus>
  update(options?: { force?: boolean; autoRestart?: boolean }): Promise<ManagedEngineUpdateResult>
  start(): Promise<{ origin: string; port: number }>
  stop(): Promise<void>
  restart(): Promise<{ origin: string; port: number }>
  checkHealth(): Promise<ManagedEngineHealthResult>
  uninstall(options?: { keepModels?: boolean }): Promise<void>
  dispose(): void
  onProgress(listener: (status: ManagedEngineStatus) => void): () => void
}
