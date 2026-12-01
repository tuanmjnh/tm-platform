# Remote & Local AI Endpoints (Vercel, Tunnels, and Self-Hosted Gateways)

## 1. Why `localhost` Fails on Vercel

When a Nuxt/Nitro or Node application is deployed on Vercel Functions, `http://127.0.0.1:PORT` or `http://localhost:PORT` refers to the Vercel Function container itself — **not** the developer's workstation running FreeLLMAPI, Ollama, or LM Studio.

`@tuanmjnh/tm-ai-client` enforces this boundary explicitly via `mode: 'local'` (`assertModeAllowed`) and `assertSafeRemoteAiEndpoint()` so hosted runtimes never silently attempt to fetch loopback addresses.

---

## 2. Supported Connection Patterns

### Pattern A — Authenticated HTTPS Tunnel (Development / Single-Owner)

```text
Browser -> Vercel Server Route -> HTTPS Tunnel (Cloudflare Tunnel / ngrok)
        -> Access Policy (Service Token / Auth) -> Local Agent -> FreeLLMAPI (localhost)
```

1. Run `cloudflared` (or `ngrok`) on the same machine as FreeLLMAPI and map only the FreeLLMAPI port.
2. Protect the published hostname with an Access **Service Auth** policy (HTTPS alone is not authorization).
3. Configure server-only environment variables in Vercel:

```dotenv
AI_PROVIDER=openai-compatible
AI_BASE_URL=https://ai-local.example.net/v1
AI_API_KEY=replace-with-server-provider-key
CF_ACCESS_CLIENT_ID=replace-with-cf-client-id
CF_ACCESS_CLIENT_SECRET=replace-with-cf-client-secret
AI_REQUEST_TIMEOUT_MS=90000
AI_ALLOWED_MODELS=model-a,model-b
```

4. Build server-only headers with `buildRemoteEndpointHeaders({ apiKey, accessClientId, accessClientSecret })`.

**Operational limitations of Pattern A**: A local PC endpoint is unavailable whenever the workstation sleeps, loses network connectivity, restarts with a dynamic IP, or saturates local VRAM/RAM. Do not treat a personal workstation as a production SLA endpoint.

### Pattern B — Reachable VPS / AI Gateway (Recommended for Production)

```text
Browser -> Vercel Server Route -> Authenticated HTTPS AI Gateway / VPS -> Model Runtime
```

Host FreeLLMAPI, vLLM, SGLang, or LiteLLM Proxy on a dedicated VPS/GPU server behind TLS, server-to-server auth, rate limiting, and health checks.

---

## 3. Security & SSRF Rules

- Never put `AI_API_KEY`, `AI_GATEWAY_TOKEN`, `CF_ACCESS_CLIENT_ID`, or `CF_ACCESS_CLIENT_SECRET` in `runtimeConfig.public`, Vite `VITE_*` vars, or `localStorage`.
- Never let a browser user submit an arbitrary `baseUrl` for the server to fetch. Always resolve endpoints from trusted server configuration and validate with `assertSafeRemoteAiEndpoint(baseUrl, { trustClass })`.
- Map connection states honestly in UI: `connected`, `degraded`, `offline`, `auth_failed`, `rate_limited`, `testing`.
