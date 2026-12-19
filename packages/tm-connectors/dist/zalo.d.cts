import { C as ConnectorDriverOptions, a as ConnectorDriver } from './types-sFIdHqlZ.cjs';

interface ZaloDriverOptions extends ConnectorDriverOptions {
    appId: string;
    appSecret: string;
    now?: () => number;
    webhookToleranceMs?: number;
}
declare function createZaloDriver(options: ZaloDriverOptions): ConnectorDriver;

export { type ZaloDriverOptions, createZaloDriver };
