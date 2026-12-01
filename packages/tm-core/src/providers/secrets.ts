import { ProviderError } from './errors.js'
import type { ProviderConfigFieldSchema, SecretResolver } from './types.js'

const REDACTED = '[REDACTED]'

const SENSITIVE_KEY_PATTERN =
  /^(?:authorization|proxy-authorization|x-api-key|cf-access-client-secret|cookie|set-cookie)$|secret|token|password|api[-_]?key|private[-_]?key|signed[-_]?url|credential/i

const BEARER_PATTERN = /\b(Bearer|Basic)\s+[A-Za-z0-9._~+/=-]{6,}/gi

/** Resolves secret references from a key-value environment map (server-only). */
export function createEnvSecretResolver(
  env: Record<string, string | undefined> = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {}
): SecretResolver {
  return {
    resolve(ref: string): string | undefined {
      const key = String(ref || '').trim()
      if (!key) return undefined
      const value = env[key]
      return typeof value === 'string' && value.length > 0 ? value : undefined
    }
  }
}

/** Resolves secret references from an explicit in-memory map (tests / controlled runtimes). */
export function createMapSecretResolver(
  entries: Record<string, string | undefined> | ReadonlyMap<string, string>
): SecretResolver {
  return {
    resolve(ref: string): string | undefined {
      const key = String(ref || '').trim()
      if (!key) return undefined
      if (entries instanceof Map) return entries.get(key)
      return (entries as Record<string, string | undefined>)[key]
    }
  }
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== 'object') return false
  const proto = Object.getPrototypeOf(value)
  return proto === Object.prototype || proto === null
}

/**
 * Recursively redacts secret fields, tokens, and authorization strings from
 * logs, diagnostics, and error payloads.
 */
export function redactSecrets<T>(
  input: T,
  extraSecretKeys: readonly string[] = [],
  seen = new WeakSet<object>()
): T {
  if (typeof input === 'string') {
    return input.replace(BEARER_PATTERN, (_m, scheme) => `${scheme} ${REDACTED}`) as unknown as T
  }
  if (!input || typeof input !== 'object') return input

  if (seen.has(input as object)) return input
  seen.add(input as object)

  if (Array.isArray(input)) {
    return input.map(item => redactSecrets(item, extraSecretKeys, seen)) as unknown as T
  }

  if (!isPlainObject(input)) return input

  const extraSet = new Set(extraSecretKeys.map(k => k.toLowerCase()))
  const out: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(input)) {
    if (SENSITIVE_KEY_PATTERN.test(key) || extraSet.has(key.toLowerCase())) {
      out[key] = value === undefined || value === null || value === '' ? value : REDACTED
    } else {
      out[key] = redactSecrets(value, extraSecretKeys, seen)
    }
  }
  return out as T
}

/** Redacts sensitive HTTP headers before logging or telemetry. */
export function redactHeaders(headers: Record<string, string | undefined>): Record<string, string | undefined> {
  const out: Record<string, string | undefined> = {}
  for (const [key, value] of Object.entries(headers)) {
    if (SENSITIVE_KEY_PATTERN.test(key)) {
      out[key] = value ? REDACTED : value
    } else {
      out[key] = value
    }
  }
  return out
}

/**
 * Guards against accidentally serializing secret fields into browser-visible
 * runtime config or public provider payloads.
 */
export function assertNoSecretsInPublicConfig(
  config: Record<string, unknown>,
  schema: readonly ProviderConfigFieldSchema[]
): void {
  const secretKeys = new Set(
    schema.filter(f => f.secret === true || f.type === 'secret').map(f => f.key)
  )
  for (const [key, value] of Object.entries(config)) {
    if (value === undefined || value === null || value === '') continue
    if (secretKeys.has(key) || SENSITIVE_KEY_PATTERN.test(key)) {
      throw new ProviderError(
        'provider.policy_violation',
        `Secret field "${key}" must not be included in public/client configuration`
      )
    }
  }
}
