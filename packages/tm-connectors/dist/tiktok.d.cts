import { C as ConnectorDriverOptions, a as ConnectorDriver } from './types-sFIdHqlZ.cjs';

interface TikTokDriverOptions extends ConnectorDriverOptions {
    clientKey: string;
    clientSecret: string;
    enableContentPosting?: boolean;
    now?: () => number;
}
declare function createTikTokDriver(options: TikTokDriverOptions): ConnectorDriver;

export { type TikTokDriverOptions, createTikTokDriver };
