import { C as ConnectorDriverOptions, a as ConnectorDriver } from './types-sFIdHqlZ.cjs';

interface NotionDriverOptions extends ConnectorDriverOptions {
    clientId: string;
    clientSecret: string;
    notionVersion?: string;
    now?: () => number;
}
declare function createNotionDriver(options: NotionDriverOptions): ConnectorDriver;
declare function parseNotionVerificationHandshake(rawBody: string | Uint8Array): string | undefined;

export { type NotionDriverOptions, createNotionDriver, parseNotionVerificationHandshake };
