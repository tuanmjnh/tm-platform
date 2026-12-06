import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import fs from 'node:fs'
import fsp from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import crypto from 'node:crypto'
import {
  bindManagedEnginesIpc,
  checksumMatches,
  createManagedEngine,
  createManagedEngineRegistry,
  findManagedEngineManifest,
  listManagedEngineManifests,
  MANAGED_TTS_ENGINE_MANIFESTS,
  venvPython
} from '../dist/engines.js'

const tempRoot = await fsp.mkdtemp(path.join(os.tmpdir(), 'tm-engines-test-'))

try {
  // 1. All 7 manifests & aliases resolved cleanly
  assert.equal(MANAGED_TTS_ENGINE_MANIFESTS.length, 7)
  assert.equal(listManagedEngineManifests().length, 7)
  assert.equal(findManagedEngineManifest('cit')?.id, 'cit_voice_studio')
  assert.equal(findManagedEngineManifest('vieneu')?.id, 'vieneu_tts')
  assert.equal(findManagedEngineManifest('kokoro')?.id, 'kokoro_fastapi')
  assert.equal(findManagedEngineManifest('voicestudio')?.id, 'voice_studio')
  assert.equal(findManagedEngineManifest('cosy-voice')?.id, 'cosyvoice')
  assert.equal(findManagedEngineManifest('gpt-sovits')?.id, 'gpt_sovits')
  assert.equal(findManagedEngineManifest('coqui')?.id, 'coqui_tts')

  // 2. Checksum comparison is timing-safe and rejects wrong lengths
  const sampleHash = crypto.createHash('sha256').update('hello').digest('hex')
  assert.equal(checksumMatches(sampleHash, sampleHash), true)
  assert.equal(checksumMatches('00', sampleHash), false)

  // 3. Archive + uv strategy: install, checksum verification, up-to-date skip, forced update keeping models, start/health/stop
  const citArchive = findManagedEngineManifest('cit_voice_studio')
  const citHash = citArchive.sourceArchive.sha256
  const uvHash = citArchive.uvBinary.sha256

  const commands = []
  let fakeChild = null
  const cit = createManagedEngine(citArchive, {
    baseDir: tempRoot,
    platform: 'win32',
    downloadFile: async (url, destination, onProgress) => {
      await fsp.mkdir(path.dirname(destination), { recursive: true })
      await fsp.writeFile(destination, 'zip-bytes', 'utf8')
      onProgress(100, 100)
      return url.includes('uv-') ? uvHash : citHash
    },
    extractZip: async (zipFile, destination) => {
      await fsp.mkdir(destination, { recursive: true })
      if (zipFile.endsWith('uv.zip')) {
        await fsp.writeFile(path.join(destination, 'uv.exe'), 'uv-bin', 'utf8')
      } else {
        const extracted = path.join(destination, 'cit-voice-studio-test', 'apps')
        await fsp.mkdir(extracted, { recursive: true })
        await fsp.writeFile(path.join(extracted, 'web_stream.py'), 'print("ok")', 'utf8')
      }
    },
    runCommand: async (command, args) => {
      commands.push([command, ...args])
      if (args.includes('sync')) {
        const py = venvPython(cit.paths, 'win32')
        await fsp.mkdir(path.dirname(py), { recursive: true })
        await fsp.writeFile(py, 'python-exe', 'utf8')
      }
      return ''
    },
    probePort: async (port) => port === 8002,
    spawnProcess: (_cmd, args, opts) => {
      fakeChild = new EventEmitter()
      fakeChild.pid = 99999
      fakeChild.exitCode = null
      fakeChild.args = args
      fakeChild.env = opts.env
      fakeChild.kill = () => {
        fakeChild.exitCode = 0
        queueMicrotask(() => fakeChild.emit('exit', 0))
      }
      return fakeChild
    },
    waitForHealth: async () => {},
    fetchImpl: async (url) => {
      assert.equal(String(url), 'http://127.0.0.1:8002/health')
      return new Response(JSON.stringify({ ok: true }), { status: 200 })
    }
  })

  const phases = []
  cit.onProgress(s => phases.push(s.phase))

  const installed = await cit.install()
  assert.equal(installed.installed, true)
  assert.equal(installed.phase, 'installed')
  assert.ok(phases.includes('downloading') && phases.includes('packages') && phases.includes('models'))

  // Persist a fake model file inside models/ and confirm update preserves it
  const cachedModel = path.join(cit.paths.models, 'kept-model.bin')
  await fsp.writeFile(cachedModel, 'model-weights', 'utf8')

  const noUpdate = await cit.update()
  assert.equal(noUpdate.updated, false)
  assert.equal(noUpdate.reason, 'already_up_to_date')

  const started = await cit.start()
  assert.equal(started.port, 8002)
  assert.equal(started.origin, 'http://127.0.0.1:8002')
  assert.equal(fakeChild.env.PORT, '8002')
  assert.equal(fakeChild.env.HF_HOME, cit.paths.models)

  const health = await cit.checkHealth()
  assert.equal(health.ok, true)

  const forcedUpdate = await cit.update({ force: true, autoRestart: true })
  assert.equal(forcedUpdate.updated, true)
  assert.equal(forcedUpdate.reason, 'restarted')
  assert.equal(fs.existsSync(cachedModel), true)

  await cit.uninstall({ keepModels: true })
  assert.equal(fs.existsSync(cachedModel), true)
  assert.equal(cit.status().installed, false)

  // Checksum mismatch fails cleanly
  const badEngine = createManagedEngine({
    ...findManagedEngineManifest('vieneu_tts'),
    dirName: 'bad-vieneu'
  }, {
    baseDir: tempRoot,
    platform: 'win32',
    downloadFile: async (_url, dest) => {
      await fsp.writeFile(dest, 'x', 'utf8')
      return 'deadbeef'.repeat(8)
    }
  })
  await assert.rejects(() => badEngine.install(), /Checksum mismatch/)

  // 4. Git-pip strategy (CosyVoice) & Electron IPC binding
  const gitCalls = []
  const registry = createManagedEngineRegistry({
    baseDir: tempRoot,
    platform: 'linux',
    manifests: ['cosyvoice'],
    runCommand: async (command, args) => {
      gitCalls.push([command, ...args])
      if (command === 'git' && args[0] === 'clone') {
        const entry = path.join(tempRoot, 'cosyvoice', 'src', 'runtime', 'python', 'fastapi')
        await fsp.mkdir(entry, { recursive: true })
        await fsp.writeFile(path.join(entry, 'server.py'), 'pass', 'utf8')
        await fsp.mkdir(path.join(tempRoot, 'cosyvoice', 'src', '.git'), { recursive: true })
      }
      if (args.includes('venv')) {
        const py = path.join(tempRoot, 'cosyvoice', 'venv', 'bin', 'python')
        await fsp.mkdir(path.dirname(py), { recursive: true })
        await fsp.writeFile(py, 'py', 'utf8')
      }
      if (args.includes('rev-parse')) return 'abc123def\n'
      return ''
    }
  })

  const handlers = new Map()
  const broadcasts = []
  const unsub = bindManagedEnginesIpc(
    { handle: (ch, fn) => handlers.set(ch, fn) },
    registry,
    { broadcast: (ch, payload) => broadcasts.push({ ch, id: payload.id, phase: payload.phase }) }
  )

  const listRes = await handlers.get('tm:engines:list')()
  assert.equal(listRes.length, 1)
  assert.equal(listRes[0].id, 'cosyvoice')

  const installRes = await handlers.get('tm:engines:install')(null, 'cosyvoice')
  assert.equal(installRes.installed, true)
  assert.ok(gitCalls.some(c => c[0] === 'git' && c[1] === 'clone' && c.includes('--recursive')))

  const updateRes = await handlers.get('tm:engines:update')(null, 'cosyvoice')
  assert.equal(updateRes.updated, true)
  assert.ok(gitCalls.some(c => c[0] === 'git' && c[1] === 'pull'))
  assert.ok(gitCalls.some(c => c[0] === 'git' && c[1] === 'submodule'))

  const guideMd = await handlers.get('tm:engines:guide')(null, 'cosyvoice')
  assert.ok(guideMd.includes('https://github.com/QwenAudio/CosyVoice'))

  await assert.rejects(() => handlers.get('tm:engines:status')(null, 'unknown-id'), /Unregistered engine/)
  assert.ok(broadcasts.some(b => b.ch === 'tm:engines:progress' && b.id === 'cosyvoice'))
  unsub()
  registry.disposeAll()

  console.log('tm-ai-client engines: all lifecycle assertions passed')
} finally {
  await fsp.rm(tempRoot, { recursive: true, force: true })
}
