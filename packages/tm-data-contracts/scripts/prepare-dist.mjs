import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const dist = join(root, 'dist')
mkdirSync(dist, { recursive: true })

const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))

const subpath = (name) => ({
  types: `./${name}.d.ts`,
  import: `./${name}.js`,
  require: `./${name}.cjs`
})

const distPkg = {
  name: pkg.name,
  version: pkg.version,
  description: pkg.description,
  type: pkg.type,
  main: './index.cjs',
  module: './index.js',
  types: './index.d.ts',
  exports: {
    '.': subpath('index'),
    './common': subpath('common'),
    './registry': subpath('registry'),
    './config': subpath('config'),
    './navigation': subpath('navigation'),
    './catalog': subpath('catalog'),
    './content': subpath('content'),
    './commerce': subpath('commerce'),
    './types': subpath('types'),
    './package.json': './package.json'
  },
  dependencies: pkg.dependencies,
  files: ['*'],
  keywords: pkg.keywords,
  author: pkg.author,
  license: pkg.license,
  publishConfig: pkg.publishConfig
}

writeFileSync(join(dist, 'package.json'), JSON.stringify(distPkg, null, 2) + '\n')
console.log('✓ dist/package.json prepared for publish')
