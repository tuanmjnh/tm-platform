"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; } function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } async function _asyncNullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return await rhsFn(); } } function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; } async function _asyncOptionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = await fn(value); } else if (op === 'call' || op === 'optionalCall') { value = await fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }

var _chunkQ3YHYSSQcjs = require('./chunk-Q3YHYSSQ.cjs');


var _chunkQWOIQDK3cjs = require('./chunk-QWOIQDK3.cjs');

// src/engines/presets.ts
var PINNED_UV_WIN32_X64 = {
  version: "0.13.7",
  url: "https://github.com/astral-sh/uv/releases/download/0.13.7/uv-x86_64-pc-windows-msvc.zip",
  sha256: "0cdc5b38fe5a8168ed6a25814f5ba43c21d313dd3187314fccb37b7cec46e021",
  size: 15236317
};
var MANAGED_TTS_ENGINE_MANIFESTS = [
  {
    id: "cit_voice_studio",
    name: "CIT Voice Studio (Local TTS)",
    dirName: "cit",
    installStrategy: "archive-uv",
    ttsProtocol: "cit-voice-studio",
    platforms: ["win32"],
    estimatedBytes: 900 * 1024 * 1024,
    portRange: { start: 8001, end: 8010 },
    healthPath: "/health",
    healthTimeoutMs: 24e4,
    sourceArchive: {
      repo: "Cuongyd196/cit-voice-studio",
      commit: "6fc8d14985b157a629392faa83c8db418d2af5ab",
      url: "https://codeload.github.com/Cuongyd196/cit-voice-studio/zip/6fc8d14985b157a629392faa83c8db418d2af5ab",
      sha256: "98df47b1281b5507932ab9a1a22a13593cbcc623b161bd7b0c2c340f6bb414a3",
      size: 3524163,
      extractedPrefix: "cit-voice-studio-"
    },
    gitSource: {
      repoUrl: "https://github.com/Cuongyd196/cit-voice-studio.git"
    },
    uvBinary: PINNED_UV_WIN32_X64,
    uvSyncArgs: ["sync", "--frozen", "--no-progress"],
    preflightPythonCheck: {
      code: 'from apps.runtime_paths import missing_vcredist; print(",".join(missing_vcredist()))',
      label: "Checking Visual C++ runtime",
      errorPrefix: "Missing Microsoft Visual C++ Redistributable"
    },
    modelSyncScript: {
      args: ["scripts/fetch_models.py"],
      label: "Downloading CIT Voice Studio models"
    },
    entrypointCheckPath: "apps/web_stream.py",
    startArgs: ["-m", "apps.web_stream"]
  },
  {
    id: "vieneu_tts",
    name: "VieNeu-TTS (Local OpenAI Speech)",
    dirName: "vieneu",
    installStrategy: "archive-uv",
    ttsProtocol: "openai-speech",
    platforms: ["win32"],
    estimatedBytes: 1500 * 1024 * 1024,
    portRange: { start: 8e3, end: 8010 },
    healthPath: "/health",
    healthTimeoutMs: 24e4,
    sourceArchive: {
      repo: "pnnbao97/VieNeu-TTS",
      commit: "512de867d49b883d50cc47989c445d070f62362f",
      url: "https://codeload.github.com/pnnbao97/VieNeu-TTS/zip/512de867d49b883d50cc47989c445d070f62362f",
      sha256: "4610a0190b3c132a78b18fe637e4bf18943950819e899d8d190941efaf3113c7",
      size: 3117785,
      extractedPrefix: "VieNeu-TTS-"
    },
    gitSource: {
      repoUrl: "https://github.com/pnnbao97/VieNeu-TTS.git"
    },
    uvBinary: PINNED_UV_WIN32_X64,
    uvSyncArgs: ["sync", "--frozen", "--no-progress"],
    entrypointCheckPath: "apps/openai_speech.py",
    startArgs: ["-m", "apps.openai_speech"]
  },
  {
    id: "kokoro_fastapi",
    name: "Kokoro FastAPI (Local TTS)",
    dirName: "kokoro-fastapi",
    installStrategy: "git-uv",
    ttsProtocol: "openai-speech",
    estimatedBytes: 1200 * 1024 * 1024,
    portRange: { start: 8880, end: 8890 },
    healthPath: "/v1/models",
    healthTimeoutMs: 24e4,
    gitSource: {
      repoUrl: "https://github.com/remsky/Kokoro-FastAPI.git"
    },
    uvSyncArgs: ["pip", "install", "-e", ".[cpu]"],
    modelSyncScript: {
      args: ["docker/scripts/download_model.py", "--output", "api/src/models/v1_0"],
      label: "Downloading Kokoro-82M voice & model weights"
    },
    entrypointCheckPath: "api/src/main.py",
    startArgs: ({ port }) => ["-m", "uvicorn", "api.src.main:app", "--host", "127.0.0.1", "--port", String(port)],
    extraEnv: ({ paths }) => ({
      PROJECT_ROOT: paths.src,
      PYTHONPATH: `${paths.src};${paths.src}/api`,
      MODEL_DIR: "src/models",
      VOICES_DIR: "src/voices/v1_0",
      USE_GPU: "false"
    })
  },
  {
    id: "voice_studio",
    name: "VoiceStudio (Local AI Voice Studio)",
    dirName: "voicestudio",
    installStrategy: "git-uv",
    ttsProtocol: "openai-speech",
    estimatedBytes: 2e3 * 1024 * 1024,
    portRange: { start: 3900, end: 3910 },
    healthPath: "/health",
    healthTimeoutMs: 24e4,
    gitSource: {
      repoUrl: "https://github.com/debpalash/VoiceStudio.git"
    },
    uvSyncArgs: ["sync", "--no-progress"],
    entrypointCheckPath: "backend/main.py",
    startArgs: ({ port, paths }) => ["-m", "uvicorn", "main:app", "--host", "127.0.0.1", "--port", String(port), "--app-dir", `${paths.src}/backend`],
    extraEnv: ({ paths }) => ({
      OMNIVOICE_BIND_HOST: "127.0.0.1",
      OMNIVOICE_DATA_DIR: paths.models
    })
  },
  {
    id: "cosyvoice",
    name: "CosyVoice (FastAPI Local TTS)",
    dirName: "cosyvoice",
    installStrategy: "git-pip",
    ttsProtocol: "cosyvoice",
    estimatedBytes: 3500 * 1024 * 1024,
    portRange: { start: 5e4, end: 50010 },
    healthPath: "/docs",
    healthTimeoutMs: 24e4,
    gitSource: {
      repoUrl: "https://github.com/QwenAudio/CosyVoice.git",
      recursive: true
    },
    pipInstallArgs: ["install", "-r", "requirements.txt"],
    entrypointCheckPath: "runtime/python/fastapi/server.py",
    startArgs: ({ port, paths }) => [
      "runtime/python/fastapi/server.py",
      "--port",
      String(port),
      "--model_dir",
      `${paths.models}/CosyVoice-300M`
    ]
  },
  {
    id: "gpt_sovits",
    name: "GPT-SoVITS (API v2)",
    dirName: "gpt-sovits",
    installStrategy: "git-pip",
    ttsProtocol: "gpt-sovits",
    estimatedBytes: 4e3 * 1024 * 1024,
    portRange: { start: 9880, end: 9890 },
    healthPath: "/docs",
    healthTimeoutMs: 24e4,
    gitSource: {
      repoUrl: "https://github.com/bilibili/GPT-SoVITS.git"
    },
    pipInstallArgs: ["install", "-r", "requirements.txt"],
    entrypointCheckPath: "api_v2.py",
    startArgs: ({ port }) => ["api_v2.py", "-a", "127.0.0.1", "-p", String(port), "-c", "GPT_SoVITS/configs/tts_infer.yaml"]
  },
  {
    id: "coqui_tts",
    name: "Coqui TTS (Local Server)",
    dirName: "coqui-tts",
    installStrategy: "git-pip",
    ttsProtocol: "coqui-tts",
    estimatedBytes: 1800 * 1024 * 1024,
    portRange: { start: 5002, end: 5012 },
    healthPath: "/",
    healthTimeoutMs: 24e4,
    gitSource: {
      repoUrl: "https://github.com/coqui-ai/TTS.git"
    },
    pipInstallArgs: ["install", "-e", "."],
    entrypointCheckPath: "TTS/server/server.py",
    startArgs: ({ port }) => ["-m", "TTS.server.server", "--port", String(port)]
  }
];
var MANIFEST_BY_ID = new Map(MANAGED_TTS_ENGINE_MANIFESTS.map((m) => [m.id, m]));
var MANIFEST_ALIASES = {
  cit: "cit_voice_studio",
  "cit-voice-studio": "cit_voice_studio",
  vieneu: "vieneu_tts",
  "vieneu-tts": "vieneu_tts",
  kokoro: "kokoro_fastapi",
  "kokoro-fastapi": "kokoro_fastapi",
  voicestudio: "voice_studio",
  "voice-studio": "voice_studio",
  omnivoice: "voice_studio",
  "cosy-voice": "cosyvoice",
  "gpt-sovits": "gpt_sovits",
  gptsovits: "gpt_sovits",
  "coqui-tts": "coqui_tts",
  coqui: "coqui_tts",
  tts: "coqui_tts"
};
function listManagedEngineManifests() {
  return MANAGED_TTS_ENGINE_MANIFESTS;
}
function findManagedEngineManifest(idOrAlias) {
  const norm = String(idOrAlias || "").trim().toLowerCase();
  if (!norm) return void 0;
  const key = MANIFEST_BY_ID.has(norm) ? norm : MANIFEST_ALIASES[norm];
  return key ? MANIFEST_BY_ID.get(key) : void 0;
}

// src/engines/manager.ts
var _crypto = require('crypto'); var _crypto2 = _interopRequireDefault(_crypto);
var _fs = require('fs'); var _fs2 = _interopRequireDefault(_fs);
var _promises = require('fs/promises'); var _promises2 = _interopRequireDefault(_promises);
var _https = require('https'); var _https2 = _interopRequireDefault(_https);
var _net = require('net'); var _net2 = _interopRequireDefault(_net);
var _path = require('path'); var _path2 = _interopRequireDefault(_path);
var _child_process = require('child_process');
var INSTALL_TIMEOUT_MS = 30 * 6e4;
var DEFAULT_HEALTH_TIMEOUT_MS = 24e4;
var SAFE_DIR_RE = /^[a-z0-9][a-z0-9._-]{0,63}$/i;
function enginePaths(baseDir, dirName) {
  if (!SAFE_DIR_RE.test(dirName)) {
    throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.bad-shape", `Unsafe engine dirName "${dirName}"`);
  }
  const dir = _path2.default.join(_path2.default.resolve(baseDir), dirName);
  return {
    dir,
    src: _path2.default.join(dir, "src"),
    venv: _path2.default.join(dir, "venv"),
    pythonDir: _path2.default.join(dir, "python"),
    cache: _path2.default.join(dir, "cache"),
    models: _path2.default.join(dir, "models"),
    uv: _path2.default.join(dir, process.platform === "win32" ? "uv.exe" : "uv"),
    stateFile: _path2.default.join(dir, "engine.json"),
    logFile: _path2.default.join(dir, "engine.log")
  };
}
function venvPython(paths, platform = process.platform) {
  return platform === "win32" ? _path2.default.join(paths.venv, "Scripts", "python.exe") : _path2.default.join(paths.venv, "bin", "python");
}
function checksumMatches(actualHex, expectedHex) {
  const actual = Buffer.from(String(actualHex || "").trim(), "hex");
  const expected = Buffer.from(String(expectedHex || "").trim(), "hex");
  return actual.length > 0 && actual.length === expected.length && _crypto2.default.timingSafeEqual(actual, expected);
}
function progressFrom(received, total, detail) {
  const size = Number(total) || 0;
  const done = Number(received) || 0;
  return {
    received: done,
    total: size,
    percent: size > 0 ? Math.max(0, Math.min(100, Math.round(done / size * 100))) : null,
    ...detail ? { detail } : {}
  };
}
function readEngineState(stateFile) {
  try {
    return JSON.parse(_fs2.default.readFileSync(stateFile, "utf8"));
  } catch (e) {
    return null;
  }
}
function resolveUvBinary(paths) {
  return _fs2.default.existsSync(paths.uv) ? paths.uv : "uv";
}
function checkEntrypointsExist(srcDir, relPaths) {
  const list = Array.isArray(relPaths) ? relPaths : [relPaths];
  return list.some((rel) => _fs2.default.existsSync(_path2.default.join(srcDir, rel)));
}
function uvEnvVars(paths, baseEnv) {
  return {
    ...baseEnv,
    UV_PROJECT_ENVIRONMENT: paths.venv,
    UV_PYTHON_INSTALL_DIR: paths.pythonDir,
    UV_CACHE_DIR: paths.cache,
    UV_NO_PROGRESS: "1"
  };
}
function serverEnvVars(manifest, paths, port, baseEnv) {
  const modelsVar = _nullishCoalesce(manifest.modelsEnvVar, () => ( "HF_HOME"));
  return {
    ...baseEnv,
    PORT: String(port),
    [modelsVar]: paths.models,
    PYTHONUTF8: "1",
    PYTHONIOENCODING: "utf-8",
    PYTHONUNBUFFERED: "1",
    HF_HUB_DISABLE_SYMLINKS_WARNING: "1",
    ...manifest.extraEnv ? manifest.extraEnv({ port, paths }) : {}
  };
}
function defaultDownloadFile(url, destination, onProgress) {
  return new Promise((resolve, reject) => {
    const request = (target, hops) => {
      _https2.default.get(target, { headers: { "user-agent": "tm-ai-client-engines" } }, (response) => {
        const status = _nullishCoalesce(response.statusCode, () => ( 0));
        if (status >= 300 && status < 400 && response.headers.location) {
          response.resume();
          if (hops <= 0) {
            reject(new Error(`Too many redirects while downloading ${target}`));
            return;
          }
          request(new URL(response.headers.location, target).toString(), hops - 1);
          return;
        }
        if (status !== 200) {
          response.resume();
          reject(new Error(`Download failed with HTTP ${status} for ${target}`));
          return;
        }
        const total = Number(response.headers["content-length"]) || 0;
        const out = _fs2.default.createWriteStream(destination);
        const hash = _crypto2.default.createHash("sha256");
        let received = 0;
        response.on("data", (chunk) => {
          received += chunk.length;
          hash.update(chunk);
          out.write(chunk);
          onProgress(received, total);
        });
        response.on("error", reject);
        out.on("error", reject);
        out.on("finish", () => resolve(hash.digest("hex")));
        response.on("end", () => out.end());
      }).on("error", reject);
    };
    request(url, 5);
  });
}
async function defaultExtractZip(zipFile, destination) {
  await _promises2.default.mkdir(destination, { recursive: true });
  const tarCmd = process.platform === "win32" ? _path2.default.join(process.env.SystemRoot || "C:\\Windows", "System32", "tar.exe") : "tar";
  const result = _child_process.spawnSync.call(void 0, tarCmd, ["-xf", zipFile, "-C", destination], { windowsHide: true });
  if (result.error) throw new Error(`Cannot extract archive: ${result.error.message}`);
  if (result.status !== 0) throw new Error(`Archive extraction exited with status ${result.status}`);
}
function defaultRunCommand(command, args, step) {
  return new Promise((resolve, reject) => {
    const child = _child_process.spawn.call(void 0, command, [...args], {
      cwd: step.cwd,
      env: step.env,
      windowsHide: true,
      stdio: ["ignore", "pipe", "pipe"]
    });
    let output = "";
    const timer = setTimeout(() => {
      child.kill();
      reject(new Error(`${step.label || command} timed out`));
    }, _nullishCoalesce(step.timeoutMs, () => ( INSTALL_TIMEOUT_MS)));
    const collect = (chunk) => {
      output = (output + String(chunk)).slice(-8e3);
    };
    _optionalChain([child, 'access', _ => _.stdout, 'optionalAccess', _2 => _2.on, 'call', _3 => _3("data", collect)]);
    _optionalChain([child, 'access', _4 => _4.stderr, 'optionalAccess', _5 => _5.on, 'call', _6 => _6("data", collect)]);
    child.on("error", (err) => {
      clearTimeout(timer);
      reject(err);
    });
    child.on("exit", (code) => {
      clearTimeout(timer);
      if (code === 0) resolve(output);
      else {
        const tail = output.trim().split("\n").slice(-3).join(" ");
        reject(new Error(`${step.label || command} failed${tail ? `: ${tail}` : ""}`));
      }
    });
  });
}
function defaultProbePort(port) {
  return new Promise((resolve) => {
    const server = _net2.default.createServer();
    server.once("error", () => resolve(false));
    server.once("listening", () => server.close(() => resolve(true)));
    server.listen(port, "127.0.0.1");
  });
}
function killWindowsTree(pid) {
  try {
    _child_process.spawnSync.call(void 0, "taskkill", ["/PID", String(pid), "/T", "/F"], { windowsHide: true });
  } catch (e2) {
  }
}
function createManagedEngine(manifestOrId, options) {
  const resolvedManifest = typeof manifestOrId === "string" ? findManagedEngineManifest(manifestOrId) : manifestOrId;
  if (!resolvedManifest) {
    throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.bad-shape", `Unknown managed engine "${String(manifestOrId)}"`);
  }
  const manifest = resolvedManifest;
  const platform = _nullishCoalesce(options.platform, () => ( process.platform));
  const baseEnv = _nullishCoalesce(options.env, () => ( process.env));
  const paths = enginePaths(options.baseDir, manifest.dirName);
  const fetchImpl = _nullishCoalesce(options.fetchImpl, () => ( globalThis.fetch));
  const downloadFile = _nullishCoalesce(options.downloadFile, () => ( defaultDownloadFile));
  const extractZip = _nullishCoalesce(options.extractZip, () => ( defaultExtractZip));
  const runCommand = _nullishCoalesce(options.runCommand, () => ( defaultRunCommand));
  const probePort = _nullishCoalesce(options.probePort, () => ( defaultProbePort));
  const internal = {
    phase: "idle",
    error: "",
    origin: "",
    port: null,
    progress: null,
    task: null,
    child: null,
    logTail: ""
  };
  const listeners = /* @__PURE__ */ new Set();
  function isInstalled() {
    return _fs2.default.existsSync(venvPython(paths, platform)) && checkEntrypointsExist(paths.src, manifest.entrypointCheckPath);
  }
  function publicStatus() {
    const persisted = readEngineState(paths.stateFile);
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
      commit: _nullishCoalesce(_optionalChain([persisted, 'optionalAccess', _7 => _7.commit]), () => ( _optionalChain([manifest, 'access', _8 => _8.sourceArchive, 'optionalAccess', _9 => _9.commit]))),
      installStrategy: manifest.installStrategy
    };
  }
  function emit(patch) {
    Object.assign(internal, patch);
    const snapshot = publicStatus();
    for (const listener of listeners) {
      try {
        listener(snapshot);
      } catch (e3) {
      }
    }
  }
  async function ensureArchiveAndUv(tmpDir) {
    const uv = manifest.uvBinary;
    const src = manifest.sourceArchive;
    const totalBytes = (_nullishCoalesce(_optionalChain([uv, 'optionalAccess', _10 => _10.size]), () => ( 0))) + (_nullishCoalesce(_optionalChain([src, 'optionalAccess', _11 => _11.size]), () => ( 0)));
    const done = { bytes: 0 };
    const track = (received, detail) => {
      emit({
        phase: "downloading",
        progress: progressFrom(done.bytes + received, totalBytes, detail)
      });
    };
    if (uv) {
      const uvZip = _path2.default.join(tmpDir, "uv.zip");
      const uvHash = await downloadFile(uv.url, uvZip, (r) => track(r, "uv"));
      done.bytes += uv.size;
      if (!checksumMatches(uvHash, uv.sha256)) {
        throw new Error(`Checksum mismatch for uv (${uv.version})`);
      }
      const uvOut = _path2.default.join(tmpDir, "uv");
      await extractZip(uvZip, uvOut);
      const exeName = platform === "win32" ? "uv.exe" : "uv";
      await _promises2.default.copyFile(_path2.default.join(uvOut, exeName), paths.uv);
    }
    if (src) {
      const srcZip = _path2.default.join(tmpDir, "source.zip");
      const srcHash = await downloadFile(src.url, srcZip, (r) => track(r, manifest.id));
      done.bytes += src.size;
      if (!checksumMatches(srcHash, src.sha256)) {
        throw new Error(`Checksum mismatch for ${manifest.name} (${src.commit.slice(0, 8)})`);
      }
      const srcOut = _path2.default.join(tmpDir, "source");
      await extractZip(srcZip, srcOut);
      const entries = await _promises2.default.readdir(srcOut);
      const folder = src.extractedPrefix ? entries.find((n) => n.startsWith(src.extractedPrefix)) : entries[0];
      if (!folder) {
        throw new Error(`Unexpected archive layout for ${manifest.name}`);
      }
      await _promises2.default.rm(paths.src, { recursive: true, force: true });
      await _promises2.default.rename(_path2.default.join(srcOut, folder), paths.src);
    }
  }
  async function syncGitRepository(mode) {
    const git = manifest.gitSource;
    if (!git) throw new Error(`Missing gitSource for ${manifest.id}`);
    emit({ phase: mode === "update" ? "updating" : "downloading", progress: null });
    if (mode === "install" || !_fs2.default.existsSync(_path2.default.join(paths.src, ".git"))) {
      await _promises2.default.rm(paths.src, { recursive: true, force: true });
      const cloneArgs = ["clone"];
      if (git.recursive) cloneArgs.push("--recursive");
      if (git.branch) cloneArgs.push("--branch", git.branch);
      cloneArgs.push(git.repoUrl, paths.src);
      await runCommand("git", cloneArgs, {
        cwd: paths.dir,
        env: baseEnv,
        label: `Cloning ${manifest.name}`
      });
      return;
    }
    await runCommand("git", ["pull", "--ff-only"], {
      cwd: paths.src,
      env: baseEnv,
      label: `Updating ${manifest.name}`
    });
    if (git.recursive) {
      await runCommand("git", ["submodule", "update", "--init", "--recursive"], {
        cwd: paths.src,
        env: baseEnv,
        label: `Updating submodules for ${manifest.name}`
      });
    }
  }
  async function installPackagesAndModels() {
    emit({ phase: "packages", progress: null });
    if (manifest.installStrategy === "git-pip") {
      const python2 = venvPython(paths, platform);
      if (!_fs2.default.existsSync(python2)) {
        const sysPy = platform === "win32" ? "python" : "python3";
        await runCommand(sysPy, ["-m", "venv", paths.venv], {
          cwd: paths.src,
          env: baseEnv,
          label: `Creating Python venv for ${manifest.name}`
        });
      }
      const pipArgs = _nullishCoalesce(manifest.pipInstallArgs, () => ( ["install", "-r", "requirements.txt"]));
      await runCommand(python2, ["-m", "pip", ...pipArgs], {
        cwd: paths.src,
        env: serverEnvVars(manifest, paths, manifest.portRange.start, baseEnv),
        label: `Installing Python dependencies for ${manifest.name}`
      });
    } else {
      const uvCmd = resolveUvBinary(paths);
      const uvArgs = _nullishCoalesce(manifest.uvSyncArgs, () => ( ["sync", "--no-progress"]));
      if (uvArgs[0] === "pip" && !_fs2.default.existsSync(venvPython(paths, platform))) {
        await runCommand(uvCmd, ["venv", paths.venv], {
          cwd: paths.src,
          env: uvEnvVars(paths, baseEnv),
          label: `Creating uv venv for ${manifest.name}`
        });
      }
      await runCommand(uvCmd, uvArgs, {
        cwd: paths.src,
        env: uvEnvVars(paths, baseEnv),
        label: `Syncing packages for ${manifest.name}`
      });
    }
    const python = venvPython(paths, platform);
    if (manifest.preflightPythonCheck) {
      const missing = (await runCommand(python, ["-c", manifest.preflightPythonCheck.code], {
        cwd: paths.src,
        env: serverEnvVars(manifest, paths, manifest.portRange.start, baseEnv),
        label: _nullishCoalesce(manifest.preflightPythonCheck.label, () => ( `Running preflight check for ${manifest.name}`))
      })).trim();
      if (missing) {
        throw new Error(`${_nullishCoalesce(manifest.preflightPythonCheck.errorPrefix, () => ( "Missing runtime prerequisite"))}: ${missing}`);
      }
    }
    if (manifest.modelSyncScript) {
      emit({ phase: "models", progress: null });
      await _promises2.default.mkdir(paths.models, { recursive: true });
      await runCommand(python, manifest.modelSyncScript.args, {
        cwd: paths.src,
        env: serverEnvVars(manifest, paths, manifest.portRange.start, baseEnv),
        label: _nullishCoalesce(manifest.modelSyncScript.label, () => ( `Downloading models for ${manifest.name}`))
      });
    }
  }
  async function resolveGitHeadCommit() {
    if (!_fs2.default.existsSync(_path2.default.join(paths.src, ".git"))) return void 0;
    try {
      return (await runCommand("git", ["rev-parse", "HEAD"], {
        cwd: paths.src,
        env: baseEnv,
        label: `Reading git revision for ${manifest.name}`
      })).trim() || void 0;
    } catch (e4) {
      return void 0;
    }
  }
  async function writePersistedState(existing) {
    const commit = await _asyncNullishCoalesce(await _asyncOptionalChain([manifest, 'access', async _12 => _12.sourceArchive, 'optionalAccess', async _13 => _13.commit]), async () => ( await resolveGitHeadCommit()));
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const payload = {
      id: manifest.id,
      commit,
      uvVersion: _optionalChain([manifest, 'access', _14 => _14.uvBinary, 'optionalAccess', _15 => _15.version]),
      installStrategy: manifest.installStrategy,
      installedAt: _nullishCoalesce(_optionalChain([existing, 'optionalAccess', _16 => _16.installedAt]), () => ( now)),
      ...existing ? { updatedAt: now } : {}
    };
    await _promises2.default.writeFile(paths.stateFile, JSON.stringify(payload, null, 2), "utf8");
  }
  async function install() {
    if (internal.task) return publicStatus();
    if (manifest.platforms && !manifest.platforms.includes(platform)) {
      throw new Error(`${manifest.name} supports [${manifest.platforms.join(", ")}] only (current: ${platform})`);
    }
    if (isInstalled()) {
      emit({ phase: "installed", error: "" });
      return publicStatus();
    }
    internal.task = (async () => {
      await _promises2.default.mkdir(paths.dir, { recursive: true });
      await _promises2.default.mkdir(paths.models, { recursive: true });
      const tmpDir = _path2.default.join(paths.dir, "tmp");
      await _promises2.default.rm(tmpDir, { recursive: true, force: true });
      await _promises2.default.mkdir(tmpDir, { recursive: true });
      try {
        if (manifest.installStrategy === "archive-uv") {
          emit({ phase: "downloading", error: "", progress: null });
          await ensureArchiveAndUv(tmpDir);
        } else {
          await syncGitRepository("install");
        }
        await installPackagesAndModels();
        await writePersistedState(null);
        emit({ phase: "installed", progress: null, error: "" });
      } finally {
        await _promises2.default.rm(tmpDir, { recursive: true, force: true }).catch(() => {
        });
      }
    })();
    try {
      await internal.task;
    } catch (error) {
      emit({
        phase: "error",
        error: error instanceof Error ? error.message : String(error),
        progress: null
      });
      throw error;
    } finally {
      internal.task = null;
    }
    return publicStatus();
  }
  async function update(opts = {}) {
    if (!isInstalled()) {
      const installedStatus = await install();
      return { updated: true, reason: "updated", status: installedStatus };
    }
    const prevState = readEngineState(paths.stateFile);
    if (manifest.installStrategy === "archive-uv" && !opts.force && _optionalChain([prevState, 'optionalAccess', _17 => _17.commit]) && _optionalChain([manifest, 'access', _18 => _18.sourceArchive, 'optionalAccess', _19 => _19.commit]) === prevState.commit) {
      return { updated: false, reason: "already_up_to_date", status: publicStatus() };
    }
    const wasRunning = Boolean(internal.child);
    if (wasRunning) await stop();
    emit({ phase: "updating", error: "", progress: null });
    const tmpDir = _path2.default.join(paths.dir, "tmp");
    try {
      if (manifest.installStrategy === "archive-uv") {
        await _promises2.default.rm(tmpDir, { recursive: true, force: true });
        await _promises2.default.mkdir(tmpDir, { recursive: true });
        await ensureArchiveAndUv(tmpDir);
      } else {
        await syncGitRepository("update");
      }
      await installPackagesAndModels();
      await writePersistedState(prevState);
      emit({ phase: "installed", error: "", progress: null });
    } catch (error) {
      emit({
        phase: "error",
        error: error instanceof Error ? error.message : String(error),
        progress: null
      });
      throw error;
    } finally {
      await _promises2.default.rm(tmpDir, { recursive: true, force: true }).catch(() => {
      });
    }
    if (wasRunning && opts.autoRestart !== false) {
      await start();
      return { updated: true, reason: "restarted", status: publicStatus() };
    }
    return { updated: true, reason: "updated", status: publicStatus() };
  }
  async function pickFreePort() {
    for (let port = manifest.portRange.start; port <= manifest.portRange.end; port++) {
      if (await probePort(port)) return port;
    }
    throw new Error(
      `No free loopback port in ${manifest.portRange.start}-${manifest.portRange.end} for ${manifest.name}`
    );
  }
  async function waitForHealth(origin) {
    if (options.waitForHealth) return options.waitForHealth(origin);
    const deadline = Date.now() + (_nullishCoalesce(manifest.healthTimeoutMs, () => ( DEFAULT_HEALTH_TIMEOUT_MS)));
    const url = `${origin}${manifest.healthPath}`;
    while (Date.now() < deadline) {
      if (!internal.child) throw new Error(`${manifest.name} stopped while starting`);
      try {
        const res = await fetchImpl(url, { signal: AbortSignal.timeout(3e3) });
        if (res.ok) return;
      } catch (e5) {
      }
      await new Promise((resolve) => setTimeout(resolve, 1e3));
    }
    throw new Error(`${manifest.name} did not respond on ${url} before timeout`);
  }
  async function start() {
    if (internal.child && internal.port) {
      return { origin: internal.origin, port: internal.port };
    }
    if (!isInstalled()) {
      throw new Error(`Install ${manifest.name} before starting`);
    }
    emit({ phase: "starting", error: "", origin: "", port: null });
    const port = await pickFreePort();
    const origin = `http://127.0.0.1:${port}`;
    const python = venvPython(paths, platform);
    const args = typeof manifest.startArgs === "function" ? manifest.startArgs({ port, paths }) : manifest.startArgs;
    const env = serverEnvVars(manifest, paths, port, baseEnv);
    const child = options.spawnProcess ? options.spawnProcess(python, [...args], { cwd: paths.src, env }) : _child_process.spawn.call(void 0, python, [...args], {
      cwd: paths.src,
      env,
      windowsHide: true,
      stdio: ["ignore", "pipe", "pipe"]
    });
    internal.child = child;
    internal.port = port;
    emit({ origin, port });
    if (!options.spawnProcess) {
      const log = _fs2.default.createWriteStream(paths.logFile, { flags: "a" });
      const collect = (chunk) => {
        log.write(chunk);
        internal.logTail = (internal.logTail + String(chunk)).slice(-4e3);
      };
      _optionalChain([child, 'access', _20 => _20.stdout, 'optionalAccess', _21 => _21.on, 'call', _22 => _22("data", collect)]);
      _optionalChain([child, 'access', _23 => _23.stderr, 'optionalAccess', _24 => _24.on, 'call', _25 => _25("data", collect)]);
    }
    child.once("exit", (code) => {
      if (internal.child !== child) return;
      const wasRunning = internal.phase === "running";
      internal.child = null;
      internal.port = null;
      internal.origin = "";
      if (internal.phase !== "stopping") {
        emit({
          phase: "stopped",
          error: wasRunning && code ? `${manifest.name} exited with code ${code}` : ""
        });
      }
    });
    try {
      await waitForHealth(origin);
    } catch (error) {
      await stop();
      const msg = error instanceof Error ? error.message : String(error);
      const tail = internal.logTail.trim().split("\n").slice(-2).join(" ");
      emit({ phase: "error", error: tail ? `${msg} \u2014 ${tail}` : msg });
      throw error;
    }
    emit({ phase: "running", origin, port, error: "" });
    return { origin, port };
  }
  async function stop() {
    const child = internal.child;
    if (!child) {
      emit({
        phase: isInstalled() ? "installed" : "idle",
        origin: "",
        port: null
      });
      return;
    }
    emit({ phase: "stopping" });
    await new Promise((resolve) => {
      let force = null;
      let deadline = null;
      const done = () => {
        if (force) clearTimeout(force);
        if (deadline) clearTimeout(deadline);
        resolve();
      };
      child.once("exit", done);
      child.kill("SIGTERM");
      if (platform === "win32" && child.pid) {
        force = setTimeout(() => {
          if (child.exitCode === null && child.pid) killWindowsTree(child.pid);
        }, 3e3);
        _optionalChain([force, 'access', _26 => _26.unref, 'optionalCall', _27 => _27()]);
      }
      deadline = setTimeout(done, 1e4);
    });
    internal.child = null;
    internal.port = null;
    internal.origin = "";
    emit({ phase: isInstalled() ? "installed" : "idle", origin: "", port: null, progress: null });
  }
  async function restart() {
    await stop();
    return start();
  }
  async function checkHealth() {
    const origin = internal.origin || `http://127.0.0.1:${manifest.portRange.start}`;
    const started = Date.now();
    try {
      const res = await fetchImpl(`${origin}${manifest.healthPath}`, {
        signal: AbortSignal.timeout(3e3)
      });
      return {
        ok: res.ok,
        origin,
        statusCode: res.status,
        latencyMs: Date.now() - started,
        ...res.ok ? {} : { error: `HTTP ${res.status}` }
      };
    } catch (err) {
      return {
        ok: false,
        origin,
        latencyMs: Date.now() - started,
        error: err instanceof Error ? err.message : String(err)
      };
    }
  }
  async function uninstall(opts = {}) {
    await stop();
    if (opts.keepModels) {
      await Promise.all([
        _promises2.default.rm(paths.src, { recursive: true, force: true }),
        _promises2.default.rm(paths.venv, { recursive: true, force: true }),
        _promises2.default.rm(paths.stateFile, { force: true })
      ]);
    } else {
      await _promises2.default.rm(paths.dir, { recursive: true, force: true });
    }
    emit({ phase: "idle", error: "", origin: "", port: null, progress: null });
  }
  function dispose() {
    const child = internal.child;
    if (!child) return;
    child.kill("SIGKILL");
    if (platform === "win32" && child.pid && child.exitCode === null) {
      killWindowsTree(child.pid);
    }
    internal.child = null;
    internal.port = null;
    internal.origin = "";
  }
  function onProgress(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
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
  };
}
function createManagedEngineRegistry(options) {
  const controllers = /* @__PURE__ */ new Map();
  const globalListeners = /* @__PURE__ */ new Set();
  function register(manifestOrId) {
    const controller = createManagedEngine(manifestOrId, options);
    if (!controllers.has(controller.id)) {
      controller.onProgress((status) => {
        for (const fn of globalListeners) {
          try {
            fn(status);
          } catch (e6) {
          }
        }
      });
      controllers.set(controller.id, controller);
    }
    return controllers.get(controller.id);
  }
  const initial = _nullishCoalesce(options.manifests, () => ( listManagedEngineManifests()));
  for (const item of initial) {
    register(item);
  }
  function get(id) {
    const found = controllers.get(id);
    if (!found) {
      throw new (0, _chunkQ3YHYSSQcjs.AIClientError)("ai.bad-shape", `Unregistered engine "${id}"`);
    }
    return found;
  }
  return {
    register,
    get,
    has: (id) => controllers.has(id),
    list: () => Array.from(controllers.values()),
    statusAll: () => Array.from(controllers.values(), (c) => c.status()),
    async stopAll() {
      await Promise.all(Array.from(controllers.values(), (c) => c.stop().catch(() => {
      })));
    },
    disposeAll() {
      for (const c of controllers.values()) c.dispose();
    },
    onProgress(listener) {
      globalListeners.add(listener);
      return () => globalListeners.delete(listener);
    }
  };
}
function bindManagedEnginesIpc(ipcMain, registry, options = {}) {
  const prefix = _nullishCoalesce(options.prefix, () => ( "tm:engines"));
  const unsub = options.broadcast ? registry.onProgress((status) => options.broadcast(`${prefix}:progress`, status)) : () => {
  };
  ipcMain.handle(`${prefix}:list`, async () => registry.statusAll());
  ipcMain.handle(`${prefix}:status`, async (_e, id) => registry.get(String(id)).status());
  ipcMain.handle(`${prefix}:install`, async (_e, id) => registry.get(String(id)).install());
  ipcMain.handle(
    `${prefix}:update`,
    async (_e, id, opts) => registry.get(String(id)).update(opts || {})
  );
  ipcMain.handle(`${prefix}:start`, async (_e, id) => registry.get(String(id)).start());
  ipcMain.handle(`${prefix}:stop`, async (_e, id) => registry.get(String(id)).stop());
  ipcMain.handle(`${prefix}:restart`, async (_e, id) => registry.get(String(id)).restart());
  ipcMain.handle(`${prefix}:health`, async (_e, id) => registry.get(String(id)).checkHealth());
  ipcMain.handle(`${prefix}:guide`, async (_e, id) => _chunkQWOIQDK3cjs.renderTTSSetupGuideMarkdown.call(void 0, String(id)));
  return unsub;
}












exports.MANAGED_TTS_ENGINE_MANIFESTS = MANAGED_TTS_ENGINE_MANIFESTS; exports.PINNED_UV_WIN32_X64 = PINNED_UV_WIN32_X64; exports.bindManagedEnginesIpc = bindManagedEnginesIpc; exports.checksumMatches = checksumMatches; exports.createManagedEngine = createManagedEngine; exports.createManagedEngineRegistry = createManagedEngineRegistry; exports.enginePaths = enginePaths; exports.findManagedEngineManifest = findManagedEngineManifest; exports.listManagedEngineManifests = listManagedEngineManifests; exports.progressFrom = progressFrom; exports.venvPython = venvPython;
//# sourceMappingURL=engines.cjs.map