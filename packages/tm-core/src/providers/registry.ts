import { validateProviderConfig } from './config.js'
import { ProviderError } from './errors.js'
import type {
  ProviderAdapterFactory,
  ProviderCategory,
  ProviderContext,
  ProviderDescriptor,
  ProviderInstance,
  ProviderMaturity,
  ProviderRegistrationOptions
} from './types.js'

export interface ProviderRegistryOptions {
  onDeprecationWarning?: (message: string, info: { requestedId: string; targetId: string }) => void
}

export interface ProviderListFilter {
  category?: ProviderCategory
  maturity?: ProviderMaturity
}

/**
 * Separates serializable provider metadata (`ProviderDescriptor`) from runtime
 * executable adapter factories (`ProviderAdapterFactory`).
 */
export class ProviderRegistry {
  private readonly descriptors = new Map<string, ProviderDescriptor>()
  private readonly adapters = new Map<string, ProviderAdapterFactory<any, any>>()
  private readonly aliases = new Map<string, string>()
  private readonly onDeprecationWarning?: ProviderRegistryOptions['onDeprecationWarning']

  constructor(options: ProviderRegistryOptions = {}) {
    this.onDeprecationWarning = options.onDeprecationWarning
  }

  registerDescriptor(descriptor: ProviderDescriptor, options: ProviderRegistrationOptions = {}): void {
    const id = descriptor.id.trim()
    if (!id) {
      throw new ProviderError('provider.invalid_config', 'Provider descriptor id must be non-empty')
    }
    if (this.descriptors.has(id) && !options.replace) {
      throw new ProviderError('provider.duplicate', `Provider "${id}" is already registered`, {
        providerId: id,
        category: descriptor.category
      })
    }

    this.descriptors.set(id, { ...descriptor, id })

    for (const alias of descriptor.aliases ?? []) {
      const cleanAlias = alias.trim()
      if (cleanAlias && cleanAlias !== id) {
        this.aliases.set(cleanAlias, id)
      }
    }
  }

  registerAdapter<
    TConfig = Record<string, unknown>,
    TInstance extends ProviderInstance = ProviderInstance
  >(
    id: string,
    factory: ProviderAdapterFactory<TConfig, TInstance>,
    options: ProviderRegistrationOptions = {}
  ): void {
    const cleanId = id.trim()
    if (!cleanId) {
      throw new ProviderError('provider.invalid_config', 'Adapter provider id must be non-empty')
    }
    if (this.adapters.has(cleanId) && !options.replace) {
      throw new ProviderError('provider.duplicate', `Adapter for provider "${cleanId}" is already registered`, {
        providerId: cleanId
      })
    }
    this.adapters.set(cleanId, factory)
  }

  register<
    TConfig = Record<string, unknown>,
    TInstance extends ProviderInstance = ProviderInstance
  >(
    descriptor: ProviderDescriptor,
    factory: ProviderAdapterFactory<TConfig, TInstance>,
    options: ProviderRegistrationOptions = {}
  ): void {
    this.registerDescriptor(descriptor, options)
    this.registerAdapter(descriptor.id, factory, options)
  }

  unregister(id: string): boolean {
    const canonical = this.resolveCanonicalId(id)
    const removedDesc = this.descriptors.delete(canonical)
    const removedAdapter = this.adapters.delete(canonical)
    for (const [alias, target] of this.aliases.entries()) {
      if (target === canonical) this.aliases.delete(alias)
    }
    return removedDesc || removedAdapter
  }

  private resolveCanonicalId(id: string): string {
    const clean = id.trim()
    const mapped = this.aliases.get(clean)
    if (mapped) {
      this.onDeprecationWarning?.(
        `Provider alias "${clean}" is deprecated; use "${mapped}" instead`,
        { requestedId: clean, targetId: mapped }
      )
      return mapped
    }
    return clean
  }

  getDescriptor(id: string): ProviderDescriptor | undefined {
    const canonical = this.resolveCanonicalId(id)
    const descriptor = this.descriptors.get(canonical)
    if (descriptor?.deprecatedBy) {
      this.onDeprecationWarning?.(
        `Provider "${descriptor.id}" is deprecated; migrate to "${descriptor.deprecatedBy}"`,
        { requestedId: descriptor.id, targetId: descriptor.deprecatedBy }
      )
    }
    return descriptor
  }

  listDescriptors(filter: ProviderListFilter = {}): ProviderDescriptor[] {
    const items = Array.from(this.descriptors.values())
    return items.filter(item => {
      if (filter.category && item.category !== filter.category) return false
      if (filter.maturity && item.maturity !== filter.maturity) return false
      return true
    })
  }

  hasAdapter(id: string): boolean {
    const canonical = this.resolveCanonicalId(id)
    return this.adapters.has(canonical)
  }

  async resolve<
    TConfig extends Record<string, unknown> = Record<string, unknown>,
    TInstance extends ProviderInstance = ProviderInstance
  >(
    id: string,
    config: TConfig,
    context: Partial<ProviderContext> = {}
  ): Promise<TInstance> {
    const descriptor = this.getDescriptor(id)
    if (!descriptor) {
      throw new ProviderError('provider.not_found', `Provider "${id}" is not registered`, {
        providerId: id
      })
    }

    const factory = this.adapters.get(descriptor.id)
    if (!factory) {
      throw new ProviderError(
        'provider.not_found',
        `No adapter registered for provider "${descriptor.id}"`,
        { providerId: descriptor.id, category: descriptor.category }
      )
    }

    const hydrated: Record<string, unknown> = { ...config }
    for (const field of descriptor.configSchema) {
      if (hydrated[field.key] === undefined && field.defaultValue !== undefined) {
        hydrated[field.key] = field.defaultValue
      }
      if ((field.secret || field.type === 'secret') && hydrated[field.key] === undefined) {
        const refKey = `${field.key}Ref`
        const refValue = hydrated[refKey]
        if (typeof refValue === 'string' && refValue.trim() && context.secretResolver) {
          const resolved = await context.secretResolver.resolve(refValue, {
            category: descriptor.category,
            providerId: descriptor.id
          })
          if (resolved !== undefined) hydrated[field.key] = resolved
        }
      }
    }

    const validation = validateProviderConfig(descriptor, hydrated)
    if (!validation.valid) {
      throw new ProviderError(
        'provider.invalid_config',
        `Invalid configuration for provider "${descriptor.id}": ${validation.errors.join('; ')}`,
        { providerId: descriptor.id, category: descriptor.category }
      )
    }

    const fullContext: ProviderContext = {
      category: descriptor.category,
      providerId: descriptor.id,
      signal: context.signal,
      secretResolver: context.secretResolver,
      logger: context.logger
    }

    return await factory(hydrated as TConfig, fullContext)
  }
}
