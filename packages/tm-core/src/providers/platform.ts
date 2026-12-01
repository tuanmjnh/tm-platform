import { ProviderError } from './errors.js'
import { ProviderRegistry, type ProviderRegistryOptions } from './registry.js'
import type {
  ProviderAdapterFactory,
  ProviderCategory,
  ProviderContext,
  ProviderDescriptor,
  ProviderInstance,
  ProviderRegistrationOptions
} from './types.js'

export interface CategoryProviderNamespace {
  registerProvider<
    TConfig = Record<string, unknown>,
    TInstance extends ProviderInstance = ProviderInstance
  >(
    descriptor: ProviderDescriptor,
    factory?: ProviderAdapterFactory<TConfig, TInstance>,
    options?: ProviderRegistrationOptions
  ): void
  providers: {
    list(): ProviderDescriptor[]
    get(id: string): ProviderDescriptor | undefined
    hasAdapter(id: string): boolean
    resolve<
      TConfig extends Record<string, unknown> = Record<string, unknown>,
      TInstance extends ProviderInstance = ProviderInstance
    >(
      id: string,
      config: TConfig,
      context?: Partial<ProviderContext>
    ): Promise<TInstance>
  }
}

export interface PlatformInstance {
  readonly registry: ProviderRegistry
  readonly ai: CategoryProviderNamespace
  readonly storage: CategoryProviderNamespace
  readonly auth: CategoryProviderNamespace
  readonly database: CategoryProviderNamespace
  readonly notification: CategoryProviderNamespace
}

function createCategoryNamespace(
  registry: ProviderRegistry,
  category: ProviderCategory
): CategoryProviderNamespace {
  return {
    registerProvider(descriptor, factory, options) {
      if (descriptor.category !== category) {
        throw new ProviderError(
          'provider.invalid_config',
          `Cannot register "${descriptor.id}" (${descriptor.category}) under "${category}"`,
          { providerId: descriptor.id, category }
        )
      }
      registry.registerDescriptor(descriptor, options)
      if (factory) {
        registry.registerAdapter(descriptor.id, factory, options)
      }
    },
    providers: {
      list: () => registry.listDescriptors({ category }),
      get: (id: string) => {
        const desc = registry.getDescriptor(id)
        return desc?.category === category ? desc : undefined
      },
      hasAdapter: (id: string) => {
        const desc = registry.getDescriptor(id)
        return desc?.category === category && registry.hasAdapter(id)
      },
      resolve: (id, config, context) => registry.resolve(id, config, context)
    }
  }
}

export function createPlatform(options: ProviderRegistryOptions = {}): PlatformInstance {
  const registry = new ProviderRegistry(options)
  return {
    registry,
    ai: createCategoryNamespace(registry, 'ai'),
    storage: createCategoryNamespace(registry, 'storage'),
    auth: createCategoryNamespace(registry, 'auth'),
    database: createCategoryNamespace(registry, 'database'),
    notification: createCategoryNamespace(registry, 'notification')
  }
}
