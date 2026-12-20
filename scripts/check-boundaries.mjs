import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(fileURLToPath(new URL('..', import.meta.url)))
const packagesDir = join(root, 'packages')

const STANDALONE_PACKAGES = [
  'tm-types',
  'tm-utils',
  'tm-validators',
  'tm-admin-contracts',
  'tm-data-contracts',
  'tm-core',
  'tm-auth',
  'tm-connectors',
  'tm-storage',
  'tm-nuxt',
  'tm-mongo',
  'tm-nuxt4-models',
  'tm-ai-client',
  'tm-chrome-ai',
  'tm-ui'
]

const SECRET_PATTERNS = [
  { name: 'AWS Access Key', re: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'GitHub Token', re: /\b(?:ghp|gho|ghu|ghs)_[A-Za-z0-9]{20,}\b/ },
  { name: 'Private Key Block', re: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ }
]

function walkFiles(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    if (entry === 'node_modules' || entry === 'dist' || entry === '.nuxt' || entry === '.output' || entry === '.pack-smoke') {
      continue
    }
    const full = join(dir, entry)
    const st = statSync(full)
    if (st.isDirectory()) walkFiles(full, out)
    else if (/\.(ts|mts|js|mjs|vue|md|json|yml|yaml)$/.test(entry)) out.push(full)
  }
  return out
}

const errors = []

// 1. Standalone packages must never import @tuanmjnh/tm-hub-client
const HUB_IMPORT_RE = /(?:from|import|require)\s*\(?['"]@tuanmjnh\/tm-hub-client/
for (const pkg of STANDALONE_PACKAGES) {
  const srcDir = join(packagesDir, pkg, 'src')
  for (const file of walkFiles(srcDir)) {
    const content = readFileSync(file, 'utf8')
    if (HUB_IMPORT_RE.test(content)) {
      errors.push(`[boundary] ${pkg}/src imports @tuanmjnh/tm-hub-client in ${file}`)
    }
  }
}

// 2. Basic secret-pattern scan across packages, examples, and docs
for (const folder of ['packages', 'examples', 'docs']) {
  const dir = join(root, folder)
  for (const file of walkFiles(dir)) {
    const content = readFileSync(file, 'utf8')
    for (const pat of SECRET_PATTERNS) {
      if (pat.re.test(content)) {
        errors.push(`[secret-scan] Potential ${pat.name} detected in ${file}`)
      }
    }
  }
}

if (errors.length > 0) {
  console.error('Boundary/secret check failed:\n' + errors.join('\n'))
  process.exit(1)
}

console.log(`check-boundaries: ${STANDALONE_PACKAGES.length} standalone packages clean, secret scan passed`)
