# @tuanmjnh/tm-ai-client

Provider-agnostic AI client and provider/model catalogue shared by TM apps.

## App-local AI configuration (0.4.0)

| Driver | Use it for | Constructor |
| --- | --- | --- |
| `createMongoAIConfigStore(db, ownerId)` | tm-tools, tm-studio (desktop + Vercel) | injected `Db` |
| `createSupabaseAIConfigStore(client, ownerId)` | Supabase deployments | injected client, `ai_connections` table (`SUPABASE_AI_CONNECTIONS_SQL`) |
| `createLocalStorageAIConfigStore(storage, ownerId)` | personal/browser clients | injected `Storage` |

Keys are sealed with `sealSecret(AI_CONFIG_SECRET, key)` before `upsertConnection`;
records expose `apiKeyCipher` only. Use `storedToAppConnection()` to build picker rows.

The two shipped consumers are tm-tools and tm-studio (desktop and Vercel), both on
`createMongoAIConfigStore` writing to the `ai_connections` collection in each app's own
MongoDB database.

## Chrome Built-in AI (`chrome_local`, 0.6.0)

`AI_PROVIDERS` includes the keyless `chrome_local` preset (`family: 'chrome-local'`)
for Chrome's on-device Gemini Nano (`LanguageModel` + `Translator`). Because it runs in
the Chrome browser rather than over HTTP `fetch`, pass a browser-side `localRunner`
from `@tuanmjnh/tm-chrome-ai/ai-client`:

```ts
import { AIClient } from '@tuanmjnh/tm-ai-client'
import { createChromeLocalAIClient } from '@tuanmjnh/tm-chrome-ai/ai-client'

const client = new AIClient({
  endpoint: { provider: 'chrome_local', baseUrl: '', mode: 'local' },
  localRunner: createChromeLocalAIClient({ defaultOutputLanguage: 'vi' })
})
```

`createInMemoryAIManagementService()` also supports `chrome_local` connections
(`baseUrl: 'chrome://ai'`, `mode: 'local'`, `discoverModels()` returning `gemini-nano`).
