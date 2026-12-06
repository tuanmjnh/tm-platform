import crypto from 'node:crypto'
import fs from 'node:fs'
import fsp from 'node:fs/promises'
import https from 'node:https'
import net from 'node:net'
import path from 'node:path'
import { spawn, spawnSync, type ChildProcess } from 'node:child_process'
import { AIClientError } from '../errors'
import { renderTTSSetupGuideMarkdown } from '../config/tts'
import { findManagedEngineManifest, listManagedEngineManifests } from './presets'
import type {
  ManagedEngineController,
  ManagedEngineHealthResult,
  ManagedEngineManifest,
  ManagedEngineOptions,
  ManagedEnginePaths,
  ManagedEnginePersistedState,
  ManagedEnginePhase,
  ManagedEngineProgress,
  ManagedEngineStatus,
  ManagedEngineUpdateResult,
  RunStepOptions
} from './types'

const INSTALL_TIMEOUT_MS = 30 * 60_000
const DEFAULT_HEALTH_TIMEOUT_MS = 240_000
const SAFE_DIR_RE = /^[a-z0-9][a-z0-9._-]{0,63}$/i

export function enginePaths(baseDir: string, dirName: string): ManagedEnginePaths {
  if (!SAFE_DIR_RE.test(dirName)) {
    throw new AIClientError('ai.bad-shape', `Unsafe engine dirName "${dirName}"`)
  }
  const dir = path.join(path.resolve(baseDir), dirName)
  return {
    dir,
    src: path.join(dir, 'src'),
    venv: path.join(dir, 'venv'),
    pythonDir: path.join(dir, 'python'),
    cache: path.join(dir, 'cache'),
    models: path.join(dir, 'models'),
    uv: path.join(dir, process.platform === 'win32' ? 'uv.exe' : 'uv'),
    stateFile: path.join(dir, 'engine.json'),
    logFile: path.join(dir, 'engine.log')
  }
}

export function venvPython(paths: ManagedEnginePaths, platform: NodeJS.Platform = process.platform): string {
  return platform === 'win32'
    ? path.join(paths.venv, 'Scripts', 'python.exe')
    : path.join(paths.venv, 'bin', 'python')
}

export function checksumMatches(actualHex: string, expectedHex: string): boolean {
  const actual = Buffer.from(String(actualHex || '').trim(), 'hex')
  const expected = Buffer.from(String(expectedHex || '').trim(), 'hex')
  return actual.length > 0 && actual.length === expected.length && crypto.timingSafeEqual(actual, expected)
}

export function progressFrom(received: number, total: number, detail?: string): ManagedEngineProgress {
  const size = Number(total) || 0
  const done = Number(received) || 0
  return {
    received: done,
    total: size,
    percent: size > 0 ? Math.max(0, Math.min(100, Math.round((done / size) * 100))) : null,
    ...(detail ? { detail } : {})
  }
}

function readEngineState(stateFile: string): ManagedEnginePersistedState | null {
  try {
    return JSON.parse(fs.readFileSync(stateFile, 'utf8')) as ManagedEnginePersistedState
  } catch {
    return null
  }
}

function resolveUvBinary(paths: ManagedEnginePaths): string {
  return fs.existsSync(paths.uv) ? paths.uv : 'uv'
}

function checkEntrypointsExist(srcDir: string, relPaths: string | readonly string[]): boolean {
  const list = Array.isArray(relPaths) ? relPaths : [relPaths]
  return list.some(rel => fs.existsSync(path.join(srcDir, rel)))
}

function uvEnvVars(paths: ManagedEnginePaths, baseEnv: Record<string, string | undefined>): Record<string, string | undefined> {
  return {
    ...baseEnv,
    UV_PROJECT_ENVIRONMENT: paths.venv,
    UV_PYTHON_INSTALL_DIR: paths.pythonDir,
    UV_CACHE_DIR: paths.cache,
    UV_NO_PROGRESS: '1'
  }
}

function serverEnvVars(
  manifest: ManagedEngineManifest,
  paths: ManagedEnginePaths,
  port: number,
  baseEnv: Record<string, string | undefined>
): Record<string, string | undefined> {
  const modelsVar = manifest.modelsEnvVar ?? 'HF_HOME'
  return {
    ...baseEnv,
    PORT: String(port),
    [modelsVar]: paths.models,
    PYTHONUTF8: '1',
    PYTHONIOENCODING: 'utf-8',
    PYTHONUNBUFFERED: '1',
    HF_HUB_DISABLE_SYMLINKS_WARNING: '1',
    ...(manifest.extraEnv ? manifest.extraEnv({ port, paths }) : {})
  }
}

function defaultDownloadFile(
  url: string,
  destination: string,
  onProgress: (received: number, total: number) => void
): Promise<string> {
  return new Promise((resolve, reject) => {
    const request = (target: string, hops: number): void => {
      https.get(target, { headers: { 'user-agent': 'tm-ai-client-engines' } }, (response) => {
        const status = response.statusCode ?? 0
        if (status >= 300 && status < 400 && response.headers.location) {
          response.resume()
          if (hops <= 0) {
            reject(new Error(`Too many redirects while downloading ${target}`))
            return
          }
          request(new URL(response.headers.location, target).toString(), hops - 1)
          return
        }
        if (status !== 200) {
          response.resume()
          reject(new Error(`Download failed with HTTP ${status} for ${target}`))
          return
        }
        const total = Number(response.headers['content-length']) || 0
        const out = fs.createWriteStream(destination)
        const hash = crypto.createHash('sha256')
        let received = 0
        response.on('data', (chunk: Buffer) => {
          received += chunk.length
          hash.update(chunk)
          out.write(chunk)
          onProgress(received, total)
        })
        response.on('error', reject)
        out.on('error', reject)
        out.on('finish', () => resolve(hash.digest('hex')))
        response.on('end', () => out.end())
      }).on('error', reject)
    }
    request(url, 5)
  })
}

async function defaultExtractZip(zipFile: string, destination: string): Promise<void> {
  await fsp.mkdir(destination, { recursive: true })
  const tarCmd = process.platform === 'win32'
    ? path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe')
    : 'tar'
  const result = spawnSync(tarCmd, ['-xf', zipFile, '-C', destination], { windowsHide: true })
  if (result.error) throw new Error(`Cannot extract archive: ${result.error.message}`)
  if (result.status !== 0) throw new Error(`Archive extraction exited with status ${result.status}`)
}

function defaultRunCommand(command: string, args: readonly string[], step: RunStepOptions): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, [...args], {
      cwd: step.cwd,
      env: step.env as NodeJS.ProcessEnv | undefined,
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe']
    })
    let output = ''
    const timer = setTimeout(() => {
      child.kill()
      reject(new Error(`${step.label || command} timed out`))
    }, step.timeoutMs ?? INSTALL_TIMEOUT_MS)

    const collect = (chunk: Buffer | string) => {
      output = (output + String(chunk)).slice(-8000)
    }
    child.stdout?.on('data', collect)
    child.stderr?.on('data', collect)
    child.on('error', (err) => {
      clearTimeout(timer)
      reject(err)
    })
    child.on('exit', (code) => {
      clearTimeout(timer)
      if (code === 0) resolve(output)
      else {
        const tail = output.trim().split('\n').slice(-3).join(' ')
        reject(new Error(`${step.label || command} failed${tail ? `: ${tail}` : ''}`))
      }
    })
  })
}

function defaultProbePort(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const server = net.createServer()
    server.once('error', () => resolve(false))
    server.once('listening', () => server.close(() => resolve(true)))
    server.listen(port, '127.0.0.1')
  })
}

function killWindowsTree(pid: number): void {
  try {
    spawnSync('taskkill', ['/PID', String(pid), '/T', '/F'], { windowsHide: true })
  } catch {
    // Process may already have exited.
  }
}

export function createManagedEngine(
  manifestOrId: string | ManagedEngineManifest,
  options: ManagedEngineOptions
): ManagedEngineController {
  const resolvedManifest = typeof manifestOrId === 'string'
    ? findManagedEngineManifest(manifestOrId)
    : manifestOrId
  if (!resolvedManifest) {
    throw new AIClientError('ai.bad-shape', `Unknown managed engine "${String(manifestOrId)}"`)
  }
  const manifest: ManagedEngineManifest = resolvedManifest

  const platform = options.platform ?? process.platform
  const baseEnv = options.env ?? process.env
  const paths = enginePaths(options.baseDir, manifest.dirName)
  const fetchImpl = options.fetchImpl ?? globalThis.fetch
  const downloadFile = options.downloadFile ?? defaultDownloadFile
  const extractZip = options.extractZip ?? defaultExtractZip
  const runCommand = options.runCommand ?? defaultRunCommand
  const probePort = options.probePort ?? defaultProbePort

  const internal = {
    phase: 'idle' as ManagedEnginePhase,
    error: '',
    origin: '',
    port: null as number | null,
    progress: null as ManagedEngineProgress | null,
    task: null as Promise<void> | null,
    child: null as ChildProcess | null,
    logTail: ''
  }

  const listeners = new Set<(status: ManagedEngineStatus) => void>()

  function isInstalled(): boolean {
    return (
      fs.existsSync(venvPython(paths, platform)) &&
      checkEntrypointsExist(paths.src, manifest.entrypointCheckPath)
    )
  }

  function publicStatus(): ManagedEngineStatus {
    const persisted = readEngineState(paths.stateFile)
    return {
      id: manifest.id,
      name: manifest.name,
      platform,
      dir: paths.dir,
      installed: isInstalled(),
      phase: internal.phase,
      origin: internal.origin,
      port: internal.port,
      error: internal.error,
      progress: internal.progress,
      running: Boolean(internal.child),
      estimatedBytes: manifest.estimatedBytes,
      commit: persisted?.commit ?? manifest.sourceArchive?.commit,
      installStrategy: manifest.installStrategy
    }
  }

  function emit(patch: Partial<typeof internal>): void {
    Object.assign(internal, patch)
    const snapshot = publicStatus()
    for (const listener of listeners) {
      try {
        listener(snapshot)
      } catch {
        // Ignore dead IPC window listeners.
      }
    }
  }

  async function ensureArchiveAndUv(tmpDir: string): Promise<void> {
    const uv = manifest.uvBinary
    const src = manifest.sourceArchive
    const totalBytes = (uv?.size ?? 0) + (src?.size ?? 0)
    const done = { bytes: 0 }

    const track = (received: number, detail: string) => {
      emit({
        phase: 'downloading',
        progress: progressFrom(done.bytes + received, totalBytes, detail)
      })
    }

    if (uv) {
      const uvZip = path.join(tmpDir, 'uv.zip')
      const uvHash = await downloadFile(uv.url, uvZip, (r) => track(r, 'uv'))
      done.bytes += uv.size
      if (!checksumMatches(uvHash, uv.sha256)) {
        throw new Error(`Checksum mismatch for uv (${uv.version})`)
      }
      const uvOut = path.join(tmpDir, 'uv')
      await extractZip(uvZip, uvOut)
      const exeName = platform === 'win32' ? 'uv.exe' : 'uv'
      await fsp.copyFile(path.join(uvOut, exeName), paths.uv)
    }

    if (src) {
      const srcZip = path.join(tmpDir, 'source.zip')
      const srcHash = await downloadFile(src.url, srcZip, (r) => track(r, manifest.id))
      done.bytes += src.size
      if (!checksumMatches(srcHash, src.sha256)) {
        throw new Error(`Checksum mismatch for ${manifest.name} (${src.commit.slice(0, 8)})`)
      }
      const srcOut = path.join(tmpDir, 'source')
      await extractZip(srcZip, srcOut)
      const entries = await fsp.readdir(srcOut)
      const folder = src.extractedPrefix
        ? entries.find(n => n.startsWith(src.extractedPrefix!))
        : entries[0]
      if (!folder) {
        throw new Error(`Unexpected archive layout for ${manifest.name}`)
      }
      await fsp.rm(paths.src, { recursive: true, force: true })
      await fsp.rename(path.join(srcOut, folder), paths.src)
    }
  }

  async function syncGitRepository(mode: 'install' | 'update'): Promise<void> {
    const git = manifest.gitSource
    if (!git) throw new Error(`Missing gitSource for ${manifest.id}`)
    emit({ phase: mode === 'update' ? 'updating' : 'downloading', progress: null })

    if (mode === 'install' || !fs.existsSync(path.join(paths.src, '.git'))) {
      await fsp.rm(paths.src, { recursive: true, force: true })
      const cloneArgs = ['clone']
      if (git.recursive) cloneArgs.push('--recursive')
      if (git.branch) cloneArgs.push('--branch', git.branch)
      cloneArgs.push(git.repoUrl, paths.src)
      await runCommand('git', cloneArgs, {
        cwd: paths.dir,
        env: baseEnv,
        label: `Cloning ${manifest.name}`
      })
      return
    }

    await runCommand('git', ['pull', '--ff-only'], {
      cwd: paths.src,
      env: baseEnv,
      label: `Updating ${manifest.name}`
    })
    if (git.recursive) {
      await runCommand('git', ['submodule', 'update', '--init', '--recursive'], {
        cwd: paths.src,
        env: baseEnv,
        label: `Updating submodules for ${manifest.name}`
      })
    }
  }

  async function installPackagesAndModels(): Promise<void> {
    emit({ phase: 'packages', progress: null })

    if (manifest.installStrategy === 'git-pip') {
      const python = venvPython(paths, platform)
      if (!fs.existsSync(python)) {
        const sysPy = platform === 'win32' ? 'python' : 'python3'
        await runCommand(sysPy, ['-m', 'venv', paths.venv], {
          cwd: paths.src,
          env: baseEnv,
          label: `Creating Python venv for ${manifest.name}`
        })
      }
      const pipArgs = manifest.pipInstallArgs ?? ['install', '-r', 'requirements.txt']
      await runCommand(python, ['-m', 'pip', ...pipArgs], {
        cwd: paths.src,
        env: serverEnvVars(manifest, paths, manifest.portRange.start, baseEnv),
        label: `Installing Python dependencies for ${manifest.name}`
      })
    } else {
      const uvCmd = resolveUvBinary(paths)
      const uvArgs = manifest.uvSyncArgs ?? ['sync', '--no-progress']
      if (uvArgs[0] === 'pip' && !fs.existsSync(venvPython(paths, platform))) {
        await runCommand(uvCmd, ['venv', paths.venv], {
          cwd: paths.src,
          env: uvEnvVars(paths, baseEnv),
          label: `Creating uv venv for ${manifest.name}`
        })
      }
      await runCommand(uvCmd, uvArgs, {
        cwd: paths.src,
        env: uvEnvVars(paths, baseEnv),
        label: `Syncing packages for ${manifest.name}`
      })
    }

    const python = venvPython(paths, platform)
    if (manifest.preflightPythonCheck) {
      const missing = (
        await runCommand(python, ['-c', manifest.preflightPythonCheck.code], {
          cwd: paths.src,
          env: serverEnvVars(manifest, paths, manifest.portRange.start, baseEnv),
          label: manifest.preflightPythonCheck.label ?? `Running preflight check for ${manifest.name}`
        })
      ).trim()
      if (missing) {
        throw new Error(`${manifest.preflightPythonCheck.errorPrefix ?? 'Missing runtime prerequisite'}: ${missing}`)
      }
    }

    if (manifest.modelSyncScript) {
      emit({ phase: 'models', progress: null })
      await fsp.mkdir(paths.models, { recursive: true })
      await runCommand(python, manifest.modelSyncScript.args, {
        cwd: paths.src,
        env: serverEnvVars(manifest, paths, manifest.portRange.start, baseEnv),
        label: manifest.modelSyncScript.label ?? `Downloading models for ${manifest.name}`
      })
    }
  }

  async function resolveGitHeadCommit(): Promise<string | undefined> {
    if (!fs.existsSync(path.join(paths.src, '.git'))) return undefined
    try {
      return (
        await runCommand('git', ['rev-parse', 'HEAD'], {
          cwd: paths.src,
          env: baseEnv,
          label: `Reading git revision for ${manifest.name}`
        })
      ).trim() || undefined
    } catch {
      return undefined
    }
  }

  async function writePersistedState(existing?: ManagedEnginePersistedState | null): Promise<void> {
    const commit = manifest.sourceArchive?.commit ?? (await resolveGitHeadCommit())
    const now = new Date().toISOString()
    const payload: ManagedEnginePersistedState = {
      id: manifest.id,
      commit,
      uvVersion: manifest.uvBinary?.version,
      installStrategy: manifest.installStrategy,
      installedAt: existing?.installedAt ?? now,
      ...(existing ? { updatedAt: now } : {})
    }
    await fsp.writeFile(paths.stateFile, JSON.stringify(payload, null, 2), 'utf8')
  }

  async function install(): Promise<ManagedEngineStatus> {
    if (internal.task) return publicStatus()
    if (manifest.platforms && !manifest.platforms.includes(platform)) {
      throw new Error(`${manifest.name} supports [${manifest.platforms.join(', ')}] only (current: ${platform})`)
    }
    if (isInstalled()) {
      emit({ phase: 'installed', error: '' })
      return publicStatus()
    }

    internal.task = (async () => {
      await fsp.mkdir(paths.dir, { recursive: true })
      await fsp.mkdir(paths.models, { recursive: true })
      const tmpDir = path.join(paths.dir, 'tmp')
      await fsp.rm(tmpDir, { recursive: true, force: true })
      await fsp.mkdir(tmpDir, { recursive: true })

      try {
        if (manifest.installStrategy === 'archive-uv') {
          emit({ phase: 'downloading', error: '', progress: null })
          await ensureArchiveAndUv(tmpDir)
        } else {
          await syncGitRepository('install')
        }
        await installPackagesAndModels()
        await writePersistedState(null)
        emit({ phase: 'installed', progress: null, error: '' })
      } finally {
        await fsp.rm(tmpDir, { recursive: true, force: true }).catch(() => {})
      }
    })()

    try {
      await internal.task
    } catch (error) {
      emit({
        phase: 'error',
        error: error instanceof Error ? error.message : String(error),
        progress: null
      })
      throw error
    } finally {
      internal.task = null
    }
    return publicStatus()
  }

  async function update(opts: { force?: boolean; autoRestart?: boolean } = {}): Promise<ManagedEngineUpdateResult> {
    if (!isInstalled()) {
      const installedStatus = await install()
      return { updated: true, reason: 'updated', status: installedStatus }
    }

    const prevState = readEngineState(paths.stateFile)
    if (
      manifest.installStrategy === 'archive-uv' &&
      !opts.force &&
      prevState?.commit &&
      manifest.sourceArchive?.commit === prevState.commit
    ) {
      return { updated: false, reason: 'already_up_to_date', status: publicStatus() }
    }

    const wasRunning = Boolean(internal.child)
    if (wasRunning) await stop()

    emit({ phase: 'updating', error: '', progress: null })
    const tmpDir = path.join(paths.dir, 'tmp')

    try {
      if (manifest.installStrategy === 'archive-uv') {
        await fsp.rm(tmpDir, { recursive: true, force: true })
        await fsp.mkdir(tmpDir, { recursive: true })
        await ensureArchiveAndUv(tmpDir)
      } else {
        await syncGitRepository('update')
      }
      await installPackagesAndModels()
      await writePersistedState(prevState)
      emit({ phase: 'installed', error: '', progress: null })
    } catch (error) {
      emit({
        phase: 'error',
        error: error instanceof Error ? error.message : String(error),
        progress: null
      })
      throw error
    } finally {
      await fsp.rm(tmpDir, { recursive: true, force: true }).catch(() => {})
    }

    if (wasRunning && opts.autoRestart !== false) {
      await start()
      return { updated: true, reason: 'restarted', status: publicStatus() }
    }
    return { updated: true, reason: 'updated', status: publicStatus() }
  }

  async function pickFreePort(): Promise<number> {
    for (let port = manifest.portRange.start; port <= manifest.portRange.end; port++) {
      if (await probePort(port)) return port
    }
    throw new Error(
      `No free loopback port in ${manifest.portRange.start}-${manifest.portRange.end} for ${manifest.name}`
    )
  }

  async function waitForHealth(origin: string): Promise<void> {
    if (options.waitForHealth) return options.waitForHealth(origin)
    const deadline = Date.now() + (manifest.healthTimeoutMs ?? DEFAULT_HEALTH_TIMEOUT_MS)
    const url = `${origin}${manifest.healthPath}`
    while (Date.now() < deadline) {
      if (!internal.child) throw new Error(`${manifest.name} stopped while starting`)
      try {
        const res = await fetchImpl(url, { signal: AbortSignal.timeout(3000) })
        if (res.ok) return
      } catch {
        // Still booting.
      }
      await new Promise(resolve => setTimeout(resolve, 1000))
    }
    throw new Error(`${manifest.name} did not respond on ${url} before timeout`)
  }

  async function start(): Promise<{ origin: string; port: number }> {
    if (internal.child && internal.port) {
      return { origin: internal.origin, port: internal.port }
    }
    if (!isInstalled()) {
      throw new Error(`Install ${manifest.name} before starting`)
    }
    emit({ phase: 'starting', error: '', origin: '', port: null })

    const port = await pickFreePort()
    const origin = `http://127.0.0.1:${port}`
    const python = venvPython(paths, platform)
    const args = typeof manifest.startArgs === 'function'
      ? manifest.startArgs({ port, paths })
      : manifest.startArgs
    const env = serverEnvVars(manifest, paths, port, baseEnv)

    const child = options.spawnProcess
      ? options.spawnProcess(python, [...args], { cwd: paths.src, env })
      : spawn(python, [...args], {
          cwd: paths.src,
          env: env as NodeJS.ProcessEnv,
          windowsHide: true,
          stdio: ['ignore', 'pipe', 'pipe']
        })

    internal.child = child
    internal.port = port
    emit({ origin, port })

    if (!options.spawnProcess) {
      const log = fs.createWriteStream(paths.logFile, { flags: 'a' })
      const collect = (chunk: Buffer | string) => {
        log.write(chunk)
        internal.logTail = (internal.logTail + String(chunk)).slice(-4000)
      }
      child.stdout?.on('data', collect)
      child.stderr?.on('data', collect)
    }

    child.once('exit', (code) => {
      if (internal.child !== child) return
      const wasRunning = internal.phase === 'running'
      internal.child = null
      internal.port = null
      internal.origin = ''
      if (internal.phase !== 'stopping') {
        emit({
          phase: 'stopped',
          error: wasRunning && code ? `${manifest.name} exited with code ${code}` : ''
        })
      }
    })

    try {
      await waitForHealth(origin)
    } catch (error) {
      await stop()
      const msg = error instanceof Error ? error.message : String(error)
      const tail = internal.logTail.trim().split('\n').slice(-2).join(' ')
      emit({ phase: 'error', error: tail ? `${msg} — ${tail}` : msg })
      throw error
    }

    emit({ phase: 'running', origin, port, error: '' })
    return { origin, port }
  }

  async function stop(): Promise<void> {
    const child = internal.child
    if (!child) {
      emit({
        phase: isInstalled() ? 'installed' : 'idle',
        origin: '',
        port: null
      })
      return
    }
    emit({ phase: 'stopping' })
    await new Promise<void>((resolve) => {
      let force: ReturnType<typeof setTimeout> | null = null
      let deadline: ReturnType<typeof setTimeout> | null = null
      const done = () => {
        if (force) clearTimeout(force)
        if (deadline) clearTimeout(deadline)
        resolve()
      }
      child.once('exit', done)
      child.kill('SIGTERM')
      if (platform === 'win32' && child.pid) {
        force = setTimeout(() => {
          if (child.exitCode === null && child.pid) killWindowsTree(child.pid)
        }, 3000)
        force.unref?.()
      }
      deadline = setTimeout(done, 10_000)
    })
    internal.child = null
    internal.port = null
    internal.origin = ''
    emit({ phase: isInstalled() ? 'installed' : 'idle', origin: '', port: null, progress: null })
  }

  async function restart(): Promise<{ origin: string; port: number }> {
    await stop()
    return start()
  }

  async function checkHealth(): Promise<ManagedEngineHealthResult> {
    const origin = internal.origin || `http://127.0.0.1:${manifest.portRange.start}`
    const started = Date.now()
    try {
      const res = await fetchImpl(`${origin}${manifest.healthPath}`, {
        signal: AbortSignal.timeout(3000)
      })
      return {
        ok: res.ok,
        origin,
        statusCode: res.status,
        latencyMs: Date.now() - started,
        ...(res.ok ? {} : { error: `HTTP ${res.status}` })
      }
    } catch (err) {
      return {
        ok: false,
        origin,
        latencyMs: Date.now() - started,
        error: err instanceof Error ? err.message : String(err)
      }
    }
  }

  async function uninstall(opts: { keepModels?: boolean } = {}): Promise<void> {
    await stop()
    if (opts.keepModels) {
      await Promise.all([
        fsp.rm(paths.src, { recursive: true, force: true }),
        fsp.rm(paths.venv, { recursive: true, force: true }),
        fsp.rm(paths.stateFile, { force: true })
      ])
    } else {
      await fsp.rm(paths.dir, { recursive: true, force: true })
    }
    emit({ phase: 'idle', error: '', origin: '', port: null, progress: null })
  }

  function dispose(): void {
    const child = internal.child
    if (!child) return
    child.kill('SIGKILL')
    if (platform === 'win32' && child.pid && child.exitCode === null) {
      killWindowsTree(child.pid)
    }
    internal.child = null
    internal.port = null
    internal.origin = ''
  }

  function onProgress(listener: (status: ManagedEngineStatus) => void): () => void {
    listeners.add(listener)
    return () => listeners.delete(listener)
  }

  return {
    id: manifest.id,
    manifest,
    paths,
    status: publicStatus,
    install,
    update,
    start,
    stop,
    restart,
    checkHealth,
    uninstall,
    dispose,
    onProgress
  }
}

export interface ManagedEngineRegistry {
  register(manifestOrId: string | ManagedEngineManifest): ManagedEngineController
  get(id: string): ManagedEngineController
  has(id: string): boolean
  list(): ManagedEngineController[]
  statusAll(): ManagedEngineStatus[]
  stopAll(): Promise<void>
  disposeAll(): void
  onProgress(listener: (status: ManagedEngineStatus) => void): () => void
}

/**
 * Shared registry for Electron Main / local Node orchestrators to register and
 * manage multiple sidecar engines (CIT Voice Studio, VieNeu-TTS, Kokoro, etc.)
 * under one lifecycle boundary.
 */
export function createManagedEngineRegistry(
  options: ManagedEngineOptions & { manifests?: readonly (string | ManagedEngineManifest)[] }
): ManagedEngineRegistry {
  const controllers = new Map<string, ManagedEngineController>()
  const globalListeners = new Set<(status: ManagedEngineStatus) => void>()

  function register(manifestOrId: string | ManagedEngineManifest): ManagedEngineController {
    const controller = createManagedEngine(manifestOrId, options)
    if (!controllers.has(controller.id)) {
      controller.onProgress((status) => {
        for (const fn of globalListeners) {
          try {
            fn(status)
          } catch {
            // Ignore dead listeners.
          }
        }
      })
      controllers.set(controller.id, controller)
    }
    return controllers.get(controller.id)!
  }

  const initial = options.manifests ?? listManagedEngineManifests()
  for (const item of initial) {
    register(item)
  }

  function get(id: string): ManagedEngineController {
    const found = controllers.get(id)
    if (!found) {
      throw new AIClientError('ai.bad-shape', `Unregistered engine "${id}"`)
    }
    return found
  }

  return {
    register,
    get,
    has: (id: string) => controllers.has(id),
    list: () => Array.from(controllers.values()),
    statusAll: () => Array.from(controllers.values(), c => c.status()),
    async stopAll() {
      await Promise.all(Array.from(controllers.values(), c => c.stop().catch(() => {})))
    },
    disposeAll() {
      for (const c of controllers.values()) c.dispose()
    },
    onProgress(listener) {
      globalListeners.add(listener)
      return () => globalListeners.delete(listener)
    }
  }
}

export interface IpcMainLike {
  handle(channel: string, listener: (event: unknown, ...args: unknown[]) => unknown): void
}

/**
 * Binds allowlisted Electron IPC handlers (`tm:engines:*`) without requiring
 * `electron` as a package dependency. Renderer callers can only reference
 * registered engine ids — never arbitrary URLs, commands, or paths.
 */
export function bindManagedEnginesIpc(
  ipcMain: IpcMainLike,
  registry: ManagedEngineRegistry,
  options: { prefix?: string; broadcast?: (channel: string, payload: ManagedEngineStatus) => void } = {}
): () => void {
  const prefix = options.prefix ?? 'tm:engines'
  const unsub = options.broadcast
    ? registry.onProgress((status) => options.broadcast!(`${prefix}:progress`, status))
    : () => {}

  ipcMain.handle(`${prefix}:list`, async () => registry.statusAll())
  ipcMain.handle(`${prefix}:status`, async (_e, id) => registry.get(String(id)).status())
  ipcMain.handle(`${prefix}:install`, async (_e, id) => registry.get(String(id)).install())
  ipcMain.handle(`${prefix}:update`, async (_e, id, opts) =>
    registry.get(String(id)).update((opts as { force?: boolean; autoRestart?: boolean }) || {})
  )
  ipcMain.handle(`${prefix}:start`, async (_e, id) => registry.get(String(id)).start())
  ipcMain.handle(`${prefix}:stop`, async (_e, id) => registry.get(String(id)).stop())
  ipcMain.handle(`${prefix}:restart`, async (_e, id) => registry.get(String(id)).restart())
  ipcMain.handle(`${prefix}:health`, async (_e, id) => registry.get(String(id)).checkHealth())
  ipcMain.handle(`${prefix}:guide`, async (_e, id) => renderTTSSetupGuideMarkdown(String(id)))

  return unsub
}
