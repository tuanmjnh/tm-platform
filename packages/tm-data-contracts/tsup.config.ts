import { defineConfig } from 'tsup'

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    common: 'src/common.ts',
    registry: 'src/registry.ts',
    config: 'src/config.ts',
    navigation: 'src/navigation.ts',
    catalog: 'src/catalog.ts',
    content: 'src/content.ts',
    commerce: 'src/commerce.ts',
    media: 'src/media.ts',
    types: 'src/types.ts'
  },
  format: ['cjs', 'esm'],
  dts: true,
  clean: true,
  splitting: true,
  sourcemap: true,
  minify: false,
  target: 'es2022',
  outExtension({ format }) {
    return {
      js: format === 'cjs' ? '.cjs' : '.js'
    }
  }
})
