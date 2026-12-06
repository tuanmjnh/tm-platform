import { ChildProcess } from 'node:child_process';
import { T as TTSProtocolKind } from './tts-CWPRu12t.cjs';
import './types-B8Mog3XQ.cjs';

type ManagedEnginePhase = 'idle' | 'downloading' | 'packages' | 'models' | 'updating' | 'installed' | 'starting' | 'running' | 'stopping' | 'stopped' | 'error';
type ManagedEngineInstallStrategy = 'archive-uv' | 'git-uv' | 'git-pip';
interface ManagedEngineProgress {
    received: number;
    total: number;
    percent: number | null;
    detail?: string;
}
interface ManagedEnginePaths {
    dir: string;
    src: string;
    venv: string;
    pythonDir: string;
    cache: string;
    models: string;
    uv: string;
    stateFile: string;
    logFile: string;
}
interface ManagedEngineArchiveSource {
    repo: string;
    commit: string;
    url: string;
    sha256: string;
    size: number;
    extractedPrefix?: string;
}
interface ManagedEngineGitSource {
    repoUrl: string;
    branch?: string;
    recursive?: boolean;
}
interface ManagedEngineUvBinary {
    version: string;
    url: string;
    sha256: string;
    size: number;
}
interface ManagedEngineManifest {
    id: string;
    name: string;
    dirName: string;
    installStrategy: ManagedEngineInstallStrategy;
    ttsProtocol?: TTSProtocolKind;
    platforms?: readonly NodeJS.Platform[];
    estimatedBytes?: number;
    portRange: {
        start: number;
        end: number;
    };
    healthPath: string;
    healthTimeoutMs?: number;
    sourceArchive?: ManagedEngineArchiveSource;
    gitSource?: ManagedEngineGitSource;
    uvBinary?: ManagedEngineUvBinary;
    uvSyncArgs?: readonly string[];
    pipInstallArgs?: readonly string[];
    modelSyncScript?: {
        args: readonly string[];
        label?: string;
    };
    preflightPythonCheck?: {
        code: string;
        label?: string;
        errorPrefix?: string;
    };
    entrypointCheckPath: string | readonly string[];
    startArgs: readonly string[] | ((ctx: {
        port: number;
        paths: ManagedEnginePaths;
    }) => readonly string[]);
    extraEnv?: (ctx: {
        port: number;
        paths: ManagedEnginePaths;
    }) => Record<string, string>;
    modelsEnvVar?: string;
}
interface ManagedEnginePersistedState {
    id: string;
    commit?: string;
    uvVersion?: string;
    installStrategy: ManagedEngineInstallStrategy;
    installedAt: string;
    updatedAt?: string;
}
interface ManagedEngineStatus {
    id: string;
    name: string;
    platform: NodeJS.Platform;
    dir: string;
    installed: boolean;
    phase: ManagedEnginePhase;
    origin: string;
    port: number | null;
    error: string;
    progress: ManagedEngineProgress | null;
    running: boolean;
    estimatedBytes?: number;
    commit?: string;
    installStrategy: ManagedEngineInstallStrategy;
}
interface ManagedEngineUpdateResult {
    updated: boolean;
    reason?: 'already_up_to_date' | 'restarted' | 'updated';
    status: ManagedEngineStatus;
}
interface ManagedEngineHealthResult {
    ok: boolean;
    origin: string;
    statusCode?: number;
    latencyMs: number;
    error?: string;
}
interface RunStepOptions {
    cwd?: string;
    env?: Record<string, string | undefined>;
    label?: string;
    timeoutMs?: number;
}
interface ManagedEngineOptions {
    baseDir: string;
    platform?: NodeJS.Platform;
    env?: Record<string, string | undefined>;
    fetchImpl?: typeof fetch;
    downloadFile?: (url: string, destination: string, onProgress: (received: number, total: number) => void) => Promise<string>;
    extractZip?: (zipFile: string, destination: string) => Promise<void>;
    runCommand?: (command: string, args: readonly string[], step: RunStepOptions) => Promise<string>;
    spawnProcess?: (command: string, args: readonly string[], opts: {
        cwd: string;
        env: Record<string, string | undefined>;
    }) => ChildProcess;
    waitForHealth?: (origin: string) => Promise<void>;
    probePort?: (port: number) => Promise<boolean>;
}
interface ManagedEngineController {
    readonly id: string;
    readonly manifest: ManagedEngineManifest;
    readonly paths: ManagedEnginePaths;
    status(): ManagedEngineStatus;
    install(): Promise<ManagedEngineStatus>;
    update(options?: {
        force?: boolean;
        autoRestart?: boolean;
    }): Promise<ManagedEngineUpdateResult>;
    start(): Promise<{
        origin: string;
        port: number;
    }>;
    stop(): Promise<void>;
    restart(): Promise<{
        origin: string;
        port: number;
    }>;
    checkHealth(): Promise<ManagedEngineHealthResult>;
    uninstall(options?: {
        keepModels?: boolean;
    }): Promise<void>;
    dispose(): void;
    onProgress(listener: (status: ManagedEngineStatus) => void): () => void;
}

/** Pinned `uv` Windows CLI archive verified by SHA-256 (matching tm-studio baseline). */
declare const PINNED_UV_WIN32_X64: ManagedEngineUvBinary;
/**
 * Ready-to-use manifests for all 7 local TTS repositories.
 * Pinned commits and checksums for `cit_voice_studio` and `vieneu_tts` match
 * `tm-studio`'s verified desktop sidecars so existing apps can reuse this module directly.
 */
declare const MANAGED_TTS_ENGINE_MANIFESTS: readonly ManagedEngineManifest[];
declare function listManagedEngineManifests(): readonly ManagedEngineManifest[];
declare function findManagedEngineManifest(idOrAlias: string): ManagedEngineManifest | undefined;

declare function enginePaths(baseDir: string, dirName: string): ManagedEnginePaths;
declare function venvPython(paths: ManagedEnginePaths, platform?: NodeJS.Platform): string;
declare function checksumMatches(actualHex: string, expectedHex: string): boolean;
declare function progressFrom(received: number, total: number, detail?: string): ManagedEngineProgress;
declare function createManagedEngine(manifestOrId: string | ManagedEngineManifest, options: ManagedEngineOptions): ManagedEngineController;
interface ManagedEngineRegistry {
    register(manifestOrId: string | ManagedEngineManifest): ManagedEngineController;
    get(id: string): ManagedEngineController;
    has(id: string): boolean;
    list(): ManagedEngineController[];
    statusAll(): ManagedEngineStatus[];
    stopAll(): Promise<void>;
    disposeAll(): void;
    onProgress(listener: (status: ManagedEngineStatus) => void): () => void;
}
/**
 * Shared registry for Electron Main / local Node orchestrators to register and
 * manage multiple sidecar engines (CIT Voice Studio, VieNeu-TTS, Kokoro, etc.)
 * under one lifecycle boundary.
 */
declare function createManagedEngineRegistry(options: ManagedEngineOptions & {
    manifests?: readonly (string | ManagedEngineManifest)[];
}): ManagedEngineRegistry;
interface IpcMainLike {
    handle(channel: string, listener: (event: unknown, ...args: unknown[]) => unknown): void;
}
/**
 * Binds allowlisted Electron IPC handlers (`tm:engines:*`) without requiring
 * `electron` as a package dependency. Renderer callers can only reference
 * registered engine ids — never arbitrary URLs, commands, or paths.
 */
declare function bindManagedEnginesIpc(ipcMain: IpcMainLike, registry: ManagedEngineRegistry, options?: {
    prefix?: string;
    broadcast?: (channel: string, payload: ManagedEngineStatus) => void;
}): () => void;

export { type IpcMainLike, MANAGED_TTS_ENGINE_MANIFESTS, type ManagedEngineArchiveSource, type ManagedEngineController, type ManagedEngineGitSource, type ManagedEngineHealthResult, type ManagedEngineInstallStrategy, type ManagedEngineManifest, type ManagedEngineOptions, type ManagedEnginePaths, type ManagedEnginePersistedState, type ManagedEnginePhase, type ManagedEngineProgress, type ManagedEngineRegistry, type ManagedEngineStatus, type ManagedEngineUpdateResult, type ManagedEngineUvBinary, PINNED_UV_WIN32_X64, type RunStepOptions, bindManagedEnginesIpc, checksumMatches, createManagedEngine, createManagedEngineRegistry, enginePaths, findManagedEngineManifest, listManagedEngineManifests, progressFrom, venvPython };
