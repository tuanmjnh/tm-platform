import { defineConfig } from 'tsup'

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    oauth: 'src/oauth.ts',
    webhooks: 'src/webhooks.ts',
    facebook: 'src/facebook.ts',
    zalo: 'src/zalo.ts',
    tiktok: 'src/tiktok.ts',
    telegram: 'src/telegram.ts',
    notion: 'src/notion.ts',
    github: 'src/github.ts',
    google: 'src/google.ts',
    'google-workspace': 'src/google-workspace/index.ts'
  },
  format: ['cjs', 'esm'],
  dts: true,
  clean: true,
  splitting: false,
  sourcemap: true,
  minify: false,
  target: 'es2022',
  outExtension({ format }) {
    return {
      js: format === 'cjs' ? '.cjs' : '.js'
    }
  }
})
