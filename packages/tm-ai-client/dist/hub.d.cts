import { A as AIScope, C as ConnectedProviderView, a as AIModelListQuery, b as AIModelPage, c as AIUsageSnapshot } from './types-N_498XtI.cjs';
import './types-B8Mog3XQ.cjs';

interface HubAIClientLike {
    ai: {
        catalog(appId?: string): Promise<{
            providers: Array<{
                provider: string;
                displayName?: string;
                connections?: Array<{
                    id: string;
                    name: string;
                    baseUrl?: string;
                    enabled?: boolean;
                    defaultModel?: string;
                }>;
                models?: Array<{
                    id: string;
                    displayName?: string;
                    enabled?: boolean;
                }>;
            }>;
        }>;
    };
}
/**
 * Optional adapter over an injected `@tuanmjnh/tm-hub-client` instance.
 * Imported via `@tuanmjnh/tm-ai-client/hub` so standalone apps never depend on Hub.
 */
declare function createHubAIManagementAdapter(hubClient: HubAIClientLike, options?: {
    appId?: string;
}): {
    listConnectedProviders(scope?: AIScope): Promise<ConnectedProviderView[]>;
    listModels(query: AIModelListQuery): Promise<AIModelPage>;
    getUsage(connectionId: string, providerId?: string): Promise<AIUsageSnapshot>;
};

export { type HubAIClientLike, createHubAIManagementAdapter };
