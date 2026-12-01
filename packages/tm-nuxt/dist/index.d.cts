import { AuthSession } from '@tuanmjnh/tm-auth';

/**
 * Validates that no server secret or credential key was accidentally placed
 * inside `runtimeConfig.public` where Vite/Nuxt would bundle it for browsers.
 */
declare function validateTmRuntimeConfig(runtimeConfig: {
    public?: Record<string, unknown>;
    [key: string]: unknown;
}): void;
interface TmRouteGuardOptions {
    getSession: () => AuthSession;
    hasPermission?: (permission: string) => boolean;
    loginPath?: string;
    forbiddenPath?: string;
}
type TmRouteGuardDecision = {
    action: 'allow';
} | {
    action: 'wait';
} | {
    action: 'redirect';
    to: string;
};
/**
 * Hydration-safe UX route guard. Never triggers redirect loops while auth state
 * is `'loading'`. Remember: UI route guards do not replace server enforcement.
 */
declare function createTmRouteGuard(options: TmRouteGuardOptions): (route: {
    path: string;
    public?: boolean;
    requiredPermission?: string | null;
}) => TmRouteGuardDecision;

export { type TmRouteGuardDecision, type TmRouteGuardOptions, createTmRouteGuard, validateTmRuntimeConfig };
