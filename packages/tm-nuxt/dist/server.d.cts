import { TokenVerifier, AuthUser } from '@tuanmjnh/tm-auth';
import { AccessContext, ResourceScope, AuthorizationOptions } from '@tuanmjnh/tm-core';

interface ServerAuthGuardOptions {
    verifyToken: TokenVerifier;
    resolvePermissions?: (user: AuthUser) => Promise<readonly string[]> | readonly string[];
    appId?: string;
    tenantId?: string;
}
interface ServerRequestLike {
    headers: Record<string, string | string[] | undefined>;
}
/**
 * Creates a stateless, per-request SSR/Nitro authorization guard.
 * Never stores user/session state in module-level globals.
 */
declare function createServerAuthGuard(options: ServerAuthGuardOptions): {
    authenticate: (req: ServerRequestLike) => Promise<{
        user: AuthUser;
        access: AccessContext;
    }>;
    require: (req: ServerRequestLike, permission: string, resource?: ResourceScope, authzOptions?: AuthorizationOptions) => Promise<{
        user: AuthUser;
        access: AccessContext;
    }>;
};

export { type ServerAuthGuardOptions, type ServerRequestLike, createServerAuthGuard };
