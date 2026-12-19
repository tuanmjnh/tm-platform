import { a as ConnectorDriver, b as ConnectorTokens, C as ConnectorDriverOptions } from './types-sFIdHqlZ.cjs';

interface GitHubDriverOptions extends ConnectorDriverOptions {
    clientId?: string;
    clientSecret?: string;
    appId?: string | number;
    privateKeyPem?: string;
    now?: () => number;
}
interface GitHubDriver extends ConnectorDriver {
    createAppJwt(input?: {
        nowSeconds?: number;
    }): Promise<string>;
    createInstallationToken(installationId: string): Promise<ConnectorTokens>;
}
declare function createGitHubAppJwt(input: {
    appId: string | number;
    privateKeyPem: string;
    nowSeconds?: number;
}): Promise<string>;
declare function createGitHubDriver(options?: GitHubDriverOptions): GitHubDriver;

export { type GitHubDriver, type GitHubDriverOptions, createGitHubAppJwt, createGitHubDriver };
