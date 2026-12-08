// Release gate: prove what a consumer actually receives.
//
// `pnpm build` and `pnpm test` run against `src/`, so they cannot catch a
// package whose tarball is missing its entry point, or a `src/` that reaches
// into an app alias. This packs every package, extracts the tarball, imports
// the packed entry point, and checks those two things.
//
// The tarball is extracted inside `packages/<pkg>/` on purpose: node then walks
// up to the package's own `node_modules` and finds the peers (vue, zod) without
// installing anything.
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const packagesDir = path.join(root, 'packages')
const smokeDir = '.pack-smoke'

const failures = []
const fail = (msg) => failures.push(msg)

// Run npm through node so no shell is involved (npm is a `.cmd` shim on
// Windows, and `shell: true` is deprecated for argument safety).
const npmCli = path.resolve(path.dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js')
const runNpm = (args, opts) =>
  fs.existsSync(npmCli)
    ? execFileSync(process.execPath, [npmCli, ...args], opts)
    : execFileSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', args, { ...opts, shell: process.platform === 'win32' })

const packages = fs
  .readdirSync(packagesDir, { withFileTypes: true })
  .filter((e) => e.isDirectory() && fs.existsSync(path.join(packagesDir, e.name, 'package.json')))
  .map((e) => e.name)
  .sort()

function checkBoundaries(pkg) {
  const src = path.join(packagesDir, pkg, 'src')
  if (!fs.existsSync(src)) return
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name)
      if (e.isDirectory()) walk(p)
      else if (/\.(ts|tsx|mts|vue)$/.test(e.name)) {
        const text = fs.readFileSync(p, 'utf8')
        for (const m of text.matchAll(/from\s+['"]([^'"]+)['"]/g)) {
          // An app alias (#shared, ~/, @/, ~~/) cannot resolve from a tarball.
          if (/^(#|~\/|@\/|~~\/|@@\/)/.test(m[1])) {
            fail(`${pkg}: ${path.relative(root, p)} imports app alias "${m[1]}"`)
          }
        }
      }
    }
  }
  walk(src)
}

function packAndImport(pkg) {
  const dir = path.join(packagesDir, pkg)
  const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'))
  const distManifest = path.join(dir, 'dist', 'package.json')
  if (!fs.existsSync(distManifest)) {
    fail(`${pkg}: dist/package.json missing — run \`pnpm build\``)
    return
  }
  const published = JSON.parse(fs.readFileSync(distManifest, 'utf8'))
  const entry = published.exports?.['.']
  if (!entry || typeof entry === 'string') {
    fail(`${pkg}: dist/package.json exports["."] is not a conditional export`)
    return
  }

  const out = path.join(dir, smokeDir)
  fs.rmSync(out, { recursive: true, force: true })
  fs.mkdirSync(out, { recursive: true })

  // Pack the published directory, not the repository root — `files: ["*"]`
  // in dist/package.json means the tarball is the built output.
  const tarball = runNpm(['pack', '--silent', '--pack-destination', smokeDir, './dist'], {
    cwd: dir,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe']
  })
    .trim()
    .split(/\r?\n/)
    .pop()

  execFileSync('tar', ['-xzf', path.join(smokeDir, tarball), '-C', smokeDir], { cwd: dir, stdio: 'pipe' })
  const extracted = path.join(out, 'package')
  const listing = fs.readdirSync(extracted)

  for (const field of ['main', 'module', 'types']) {
    const name = published[field]
    if (!name) continue
    if (!fs.existsSync(path.join(extracted, name))) {
      fail(`${pkg}: packed tarball has no ${field} (${name}); has ${listing.join(', ')}`)
    }
  }
  for (const [sub, target] of Object.entries(published.exports)) {
    if (sub === './package.json') continue
    const rel = typeof target === 'string' ? target : target.import || target.default
    if (rel && !fs.existsSync(path.join(extracted, rel))) {
      fail(`${pkg}: packed tarball has no export "${sub}" -> ${rel}`)
    }
  }

  const specifier = 'file:///' + path.join(extracted, entry.import || entry.default).replace(/\\/g, '/')
  try {
    execFileSync(process.execPath, ['--input-type=module', '-e', `await import(${JSON.stringify(specifier)})`], {
      cwd: extracted,
      stdio: 'pipe'
    })
  } catch (err) {
    fail(`${pkg}: importing the packed entry point failed\n${err.stderr?.toString().trim() || err.message}`)
  }

  fs.rmSync(out, { recursive: true, force: true })
  return { pkg, version: published.version, entry: entry.import || entry.default, files: listing.length }
}

console.log(`Release gate — ${packages.length} packages\n`)

const graph = []
for (const pkg of packages) {
  checkBoundaries(pkg)
  try {
    const result = packAndImport(pkg)
    if (result) {
      graph.push(result)
      console.log(`  ok  ${pkg}@${result.version}  ${result.entry}  (${result.files} entries)`)
    }
  } catch (err) {
    fail(`${pkg}: ${err.stderr?.toString().trim() || err.message}`)
  }
}

// Packages are consumed by pinned commit, so a published interface is a
// contract: the set of export subpaths may only grow.
const expectedSubpaths = {
  'tm-admin-contracts': ['./public', './public/v1', './service/v1', './common', './types'],
  'tm-data-contracts': ['./common', './registry', './config', './navigation', './catalog', './content', './commerce', './types'],
  'tm-cut-core': ['./generationAdapter', './providerAdapter']
}
for (const { pkg } of graph) {
  const published = JSON.parse(fs.readFileSync(path.join(packagesDir, pkg, 'dist', 'package.json'), 'utf8'))
  for (const sub of expectedSubpaths[pkg] || []) {
    if (!(sub in published.exports)) fail(`${pkg}: export subpath "${sub}" disappeared`)
  }
}

if (failures.length) {
  console.error(`\n${failures.length} failure(s):\n`)
  for (const f of failures) console.error('  - ' + f)
  process.exit(1)
}
console.log(`\nAll ${graph.length} tarballs contain their entry points and import cleanly.`)
