import { defineConfig } from 'tsup'

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    public: 'src/public/index.ts',
    'public/v1': 'src/public/v1/index.ts',
    'service/v1': 'src/service/v1/index.ts',
    common: 'src/common.ts',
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
