import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const dist = join(root, 'dist')
mkdirSync(dist, { recursive: true })

const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
const entries = ['index', 'oauth', 'webhooks', 'facebook', 'zalo', 'tiktok', 'telegram', 'notion', 'github', 'google', 'google-workspace']

const exports = {
  '.': {
    types: './index.d.ts',
    import: './index.js',
    require: './index.cjs'
  }
}
for (const entry of entries.slice(1)) {
  exports[`./${entry}`] = {
    types: `./${entry}.d.ts`,
    import: `./${entry}.js`,
    require: `./${entry}.cjs`
  }
}
exports['./package.json'] = './package.json'

const distPkg = {
  name: pkg.name,
  version: pkg.version,
  description: pkg.description,
  type: pkg.type,
  main: './index.cjs',
  module: './index.js',
  types: './index.d.ts',
  exports,
  files: ['*'],
  keywords: pkg.keywords,
  author: pkg.author,
  license: pkg.license,
  publishConfig: pkg.publishConfig
}

writeFileSync(join(dist, 'package.json'), JSON.stringify(distPkg, null, 2) + '\n')
console.log('✓ dist/package.json prepared for publish')
