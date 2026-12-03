import { D as DownloadChromeLocalModelsOptions } from './downloader-D14DoZdi.cjs';
import { C as ChromeExtensionSurface, a as ChromeAISessionPool, b as ChromeLocalAIStatus } from './sessionPool-BmtX1v5U.cjs';

interface ChromeStorageAreaLike {
    get(keys: string | string[] | null): Promise<Record<string, unknown>>;
    set(items: Record<string, unknown>): Promise<void>;
    remove?(keys: string | string[]): Promise<void>;
}
interface ExtensionSurfaceDetectionInput {
    href?: string;
    hasWindow?: boolean;
    isServiceWorker?: boolean;
    popupViewMatch?: boolean;
    sidePanelHint?: boolean;
    offscreenHint?: boolean;
    optionsHint?: boolean;
}
/**
 * Detects which Chrome Extension (MV3) or browser surface the code is running in
 * so callers can block 4GB downloads / long generations inside ephemeral Popups
 * and guide users to Side Panel, Options, or Offscreen Document.
 */
declare function detectExtensionSurface(input?: ExtensionSurfaceDetectionInput): ChromeExtensionSurface;
interface AssertSafeSurfaceOptions {
    surface?: ChromeExtensionSurface;
    allowPopup?: boolean;
    allowServiceWorker?: boolean;
    detectionInput?: ExtensionSurfaceDetectionInput;
}
/**
 * Guards against running ~4GB model downloads or long-running AI generation
 * inside a Chrome Extension Popup (which auto-closes on blur and cancels the
 * session/monitor) or an ephemeral MV3 Service Worker.
 */
declare function assertSafeLongRunningSurface(action: 'download' | 'generate', options?: AssertSafeSurfaceOptions): ChromeExtensionSurface;
/**
 * Extension-safe wrapper for `downloadChromeLocalModels` that blocks execution
 * inside ephemeral Popups / Service Workers before starting the ~4GB download.
 */
declare function downloadChromeLocalModelsFromExtension(options?: DownloadChromeLocalModelsOptions & AssertSafeSurfaceOptions): Promise<ChromeLocalAIStatus>;
/** Minimal stored connection record compatible with `@tuanmjnh/tm-ai-client`'s `AIConfigStore`. */
interface ChromeStoredAIModel {
    modelId: string;
    displayName?: string;
    enabled: boolean;
    isPrimary?: boolean;
    discoveredAt?: string;
}
interface ChromeStoredAIConnection {
    ownerId: string;
    connectionId: string;
    providerKey: string;
    baseUrl: string;
    apiKeyCipher: string;
    apiKeyEnv?: string;
    enabled: boolean;
    models: ChromeStoredAIModel[];
    createdAt?: string;
    updatedAt?: string;
}
type ChromeStoredAIConnectionInput = Omit<ChromeStoredAIConnection, 'ownerId' | 'models' | 'createdAt' | 'updatedAt'> & {
    models?: Array<Partial<ChromeStoredAIModel> & {
        modelId: string;
    }>;
};
interface ChromeAIConfigStore {
    listConnections(): Promise<ChromeStoredAIConnection[]>;
    upsertConnection(record: ChromeStoredAIConnectionInput): Promise<ChromeStoredAIConnection>;
    removeConnection(connectionId: string): Promise<void>;
    replaceModels(connectionId: string, models: ChromeStoredAIModel[]): Promise<void>;
}
/**
 * Async `AIConfigStore` backed by `chrome.storage.local` or `chrome.storage.sync`
 * so Chrome Extensions can persist both API-key providers and `chrome_local`
 * using the exact same store interface as TM Nuxt/Node apps.
 */
declare function createChromeStorageAIConfigStore(storageArea: ChromeStorageAreaLike, ownerId: string, options?: {
    keyPrefix?: string;
}): ChromeAIConfigStore;
interface LifecycleCleanupOptions {
    pool?: ChromeAISessionPool;
    target?: {
        addEventListener?: (event: string, listener: () => void) => void;
        removeEventListener?: (event: string, listener: () => void) => void;
    };
    onSuspendEvent?: {
        addListener?: (listener: () => void) => void;
        removeListener?: (listener: () => void) => void;
    };
}
/**
 * Registers automatic `pool.destroyAll()` cleanup when a Side Panel, Options tab,
 * or Offscreen Document unloads or suspends, preventing VRAM leaks.
 */
declare function registerExtensionLifecycleCleanup(options?: LifecycleCleanupOptions): () => void;

export { type AssertSafeSurfaceOptions, type ChromeAIConfigStore, type ChromeStorageAreaLike, type ChromeStoredAIConnection, type ChromeStoredAIConnectionInput, type ChromeStoredAIModel, type ExtensionSurfaceDetectionInput, type LifecycleCleanupOptions, assertSafeLongRunningSurface, createChromeStorageAIConfigStore, detectExtensionSurface, downloadChromeLocalModelsFromExtension, registerExtensionLifecycleCleanup };
