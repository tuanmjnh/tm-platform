import { C as ConnectorDriverOptions, a as ConnectorDriver } from './types-sFIdHqlZ.cjs';

declare function createTelegramDriver(options?: ConnectorDriverOptions): ConnectorDriver;
interface TelegramLoginWidgetInput {
    data: Record<string, string | number | undefined>;
    botToken: string;
    nowMs?: number;
    maxAgeSeconds?: number;
}
declare function verifyTelegramLoginWidget(input: TelegramLoginWidgetInput): Promise<boolean>;

export { type TelegramLoginWidgetInput, createTelegramDriver, verifyTelegramLoginWidget };
