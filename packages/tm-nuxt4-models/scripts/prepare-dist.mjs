import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const dist = join(root, 'dist')
mkdirSync(dist, { recursive: true })

const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))

const distPkg = {
  name: pkg.name,
  version: pkg.version,
  description: pkg.description,
  type: pkg.type,
  main: './index.cjs',
  module: './index.js',
  types: './index.d.ts',
  exports: {
    '.': {
      types: './index.d.ts',
      import: './index.js',
      require: './index.cjs'
    },
    './schemas': {
      types: './schemas.d.ts',
      import: './schemas.js',
      require: './schemas.cjs'
    },
    './user': {
      types: './user.d.ts',
      import: './user.js',
      require: './user.cjs'
    },
    './cms': {
      types: './cms.d.ts',
      import: './cms.js',
      require: './cms.cjs'
    },
    './package.json': './package.json'
  },
  files: ['*'],
  peerDependencies: pkg.peerDependencies,
  keywords: pkg.keywords,
  author: pkg.author,
  license: pkg.license,
  publishConfig: pkg.publishConfig
}

writeFileSync(join(dist, 'package.json'), JSON.stringify(distPkg, null, 2) + '\n')
console.log('✓ dist/package.json prepared for publish')
