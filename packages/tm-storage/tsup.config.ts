import { defineConfig } from 'tsup'

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    local: 'src/adapters/local.ts',
    s3: 'src/adapters/s3.ts',
    supabase: 'src/adapters/supabase.ts',
    uploadthing: 'src/adapters/uploadthing.ts',
    hub: 'src/adapters/hub.ts'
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
