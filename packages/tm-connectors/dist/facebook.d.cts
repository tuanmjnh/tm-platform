import { C as ConnectorDriverOptions, a as ConnectorDriver } from './types-sFIdHqlZ.cjs';

interface FacebookDriverOptions extends ConnectorDriverOptions {
    appId: string;
    appSecret: string;
    graphVersion?: string;
    now?: () => number;
}
declare function createFacebookDriver(options: FacebookDriverOptions): ConnectorDriver;

export { type FacebookDriverOptions, createFacebookDriver };
