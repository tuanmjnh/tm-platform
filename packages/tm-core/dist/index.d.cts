declare const formatDate: (dateString?: string | number | Date | null, locale?: string | null) => string;
declare const formatTimeAgo: (date: string | Date | number | undefined | null, locale?: string | null) => string;
declare const formatNumber: (value: number | string | undefined | null, intlOptions?: Intl.NumberFormatOptions, locale?: string | null) => string;

interface CurrencyDisplayOptions {
    /** Currency symbol (e.g. '₫', '$', '€'). Falls back to currencyCode if omitted. */
    symbol?: string;
    /** ISO currency code used when `symbol` is empty or omitted. */
    currencyCode?: string;
    /** Number of decimal places to format (`0` or `2`). Defaults to `0`. */
    decimalPlaces?: 0 | 2;
    /** Placement relative to formatted digits. Defaults to `'suffix'`. */
    position?: 'suffix' | 'prefix';
    /** Whether to insert a space between the number and symbol. Defaults to `true`. */
    space?: boolean;
    /** BCP 47 locale passed to `Intl.NumberFormat`. Defaults to `'vi-VN'`. */
    numberFormat?: string;
    /** Returned when `amount` is null/undefined/NaN. Defaults to `'0'`. */
    fallback?: string;
}
/**
 * Formats a public numeric amount according to explicit display settings.
 *
 * Respects `R-06`: never performs implicit minor-unit scaling or FX conversion.
 * Callers must pass the exact numeric value and matching `decimalPlaces` / `symbol`.
 */
declare function formatCurrencyAmount(amount: number | string | null | undefined, options?: CurrencyDisplayOptions): string;

type LocalizedTextMap = Record<string, string>;
/**
 * Checks whether a key is a syntactically valid locale code and not a prototype-pollution key.
 */
declare function isSafeLocaleKey(key: string): boolean;
/**
 * Normalizes a localized field (`Map<string, unknown>`, plain object, JSON string,
 * positional array `[vi, en, ...]`, or legacy numeric-key object `{ "0": "vi" }`)
 * into a plain safe `Record<string, string>` while stripping prototype-pollution keys.
 */
declare function normalizeLocalizedRecord(input: unknown): LocalizedTextMap;
/**
 * Deterministic localized text lookup matching TM-Admin fallback chain:
 * requested `locale` -> `defaultLocale` -> first non-empty entry -> `fallback`.
 */
declare function resolveLocalized(map: LocalizedTextMap | Map<string, string> | string | undefined | null, locale: string, defaultLocale?: string, fallback?: string): string;

interface NormalizePhoneOptions {
    /** Normalize leading Vietnamese country code `84...` (when >= 10 digits) to `0...`. Defaults to `true`. */
    normalizeVnCountryCode?: boolean;
}
interface OrderLineMathInput {
    quantity: number;
    unitPrice: number;
}
interface OrderLinesSummary {
    subtotal: number;
    totalQuantity: number;
}
/**
 * Strips non-digit characters from phone numbers and optionally normalizes leading
 * `84` country prefixes to `0` for order/customer lookups across TM-Admin and TM-Site.
 */
declare function normalizePhoneDigits(raw: string, options?: NormalizePhoneOptions): string;
/**
 * Computes pure non-negative line total (`quantity * unitPrice`) with finite clamping.
 * Does not assume tax, discount, or currency unit conversions (`R-06` safe).
 */
declare function calculateOrderLineTotal(quantity: number, unitPrice: number): number;
/**
 * Aggregates line totals and total item quantities without imposing app-specific promo or shipping rules (`D5`).
 */
declare function summarizeOrderLines(lines: readonly OrderLineMathInput[]): OrderLinesSummary;

interface PaginationClampInput {
    page?: unknown;
    limit?: unknown;
    defaultLimit?: number;
    maxLimit?: number;
}
interface ClampedPagination {
    page: number;
    limit: number;
    skip: number;
}
/**
 * Sanitizes public navigation/CTA URLs for shared TM-Admin / TM-Site consumption.
 * Blocks `javascript:`, `data:`, `vbscript:` protocols and protocol-relative `//` URLs.
 */
declare function sanitizePublicHref(raw: string): string;
/**
 * Normalizes a relative source redirect path to start with a single `/` and have no
 * trailing slash (except root `/`). Rejects empty, unparseable, or control-char inputs.
 */
declare function normalizeRedirectFromPath(raw: string): string;
/**
 * Normalizes a redirect destination path or safe `http(s):` URL.
 * Rejects dangerous protocols and protocol-relative `//`.
 */
declare function normalizeRedirectToPath(raw: string): string;
/**
 * Formats an SEO title using TM-Admin's `%s` template convention (e.g. `'%s | Brand'`).
 */
declare function formatSeoTitle(title: string, titleTemplate?: string, siteShortName?: string): string;
/**
 * Clamps page/limit query parameters safely (`page >= 1`, `1 <= limit <= maxLimit`)
 * and computes zero-based `skip`.
 */
declare function clampPagination(input?: PaginationClampInput): ClampedPagination;

declare const toSlug: (str: string) => string;
declare const toCode: (str: string) => string;
declare const toNormalize: (string: string) => string;
declare const generateEan13: () => string;

declare const minifySvg: (svg: string) => string;
declare const escapeRegExp: (string: string) => string;

/**
 * Text transformations — pure string helpers, no platform access.
 *
 * Two groups are deliberately different from `codec/encoding.ts`:
 * the Base64/URL/HTML helpers here are *lenient* (they return the input
 * unchanged instead of throwing), because the text-utility UI applies them to
 * whatever the user pasted. That difference is preserved on purpose: the
 * encoding module's strict versions are what a form validator wants, these are
 * what a "try it" button wants.
 */
interface TextStats {
    chars: number;
    charsNoSpaces: number;
    words: number;
    lines: number;
    paragraphs: number;
    readingTimeMinutes: number;
}
declare function toUpperCase(text: string): string;
declare function toLowerCase(text: string): string;
declare function toCapitalize(text: string): string;
declare function toSentenceCase(text: string): string;
declare function toCamelCase(text: string): string;
declare function toPascalCase(text: string): string;
declare function toKebabCase(text: string): string;
declare function toSnakeCase(text: string): string;
declare function toConstantCase(text: string): string;
declare function toAlternatingCase(text: string): string;
declare function toInverseCase(text: string): string;
declare function removeVietnameseAccents(text: string): string;
/**
 * Slug for the text utility, which treats `_` as a separator so
 * `hello_world` becomes `hello-world`. `slug/index.ts`'s `toSlug` deletes the
 * underscore instead, so the two are not interchangeable and carry distinct
 * names rather than one pretending to be the other.
 */
declare function slugify(text: string): string;
declare function cleanSpaces(text: string): string;
declare function removeEmptyLines(text: string): string;
declare function removeDuplicateLines(text: string): string;
declare function sortLinesAsc(text: string): string;
declare function sortLinesDesc(text: string): string;
declare function reverseLines(text: string): string;
declare function reverseCharacters(text: string): string;
declare function numberLines(text: string): string;
/** Lenient Base64: unencodable input passes through unchanged. */
declare function encodeBase64Safe(text: string): string;
/** Lenient Base64 decode: undecodable input passes through unchanged. */
declare function decodeBase64Safe(text: string): string;
declare function encodeUrlSafe(text: string): string;
declare function decodeUrlSafe(text: string): string;
declare function escapeHtmlSafe(text: string): string;
declare function unescapeHtmlSafe(text: string): string;
declare function countStats(text: string): TextStats;

declare const getImage: (img: unknown, customKey?: string | string[] | null) => string;
declare const cleanImageUrl: (url: string) => string;
declare const isRawSvg: (val?: string) => boolean;
declare const isIconify: (url?: string) => boolean;
declare const isSpecialImage: (url?: string | null) => boolean;
declare const isImage: (url?: string) => boolean;
type DisplayType = 'svg' | 'image' | 'icon';
declare const detectDisplayType: (val?: string) => DisplayType;
declare const ensureForwardSlash: (url: string) => string;

declare const sanitizeSvg: (svg: string, prefix?: string) => string;

declare const readCsv: (csvText: string) => Record<string, string>[];
declare const readJson: (jsonText: string) => any[];
declare const downloadFile: (url: string, filename?: string) => Promise<void>;

/**
 * Coalesce concurrent calls into a single in-flight run.
 *
 * While a run is pending, every caller receives the same promise instead of
 * starting another run. The lock clears when the run settles (resolve or
 * reject), so the next call after that starts fresh. Used to stop duplicated
 * network fetches (e.g. notifications) from exhausting the shared rate limit.
 */
declare function createInflight<T>(): (task: () => Promise<T>) => Promise<T>;

type PoolItemStatus = 'waiting' | 'running' | 'done' | 'failed' | 'cancelled';
interface PoolItem {
    id: string;
    status: PoolItemStatus;
    retry: number;
}
interface BatchPoolOptions<T extends PoolItem> {
    concurrency: () => number;
    pauseMs: () => number;
    maxRetry: () => number;
    isPaused: () => boolean;
    isStopping: () => boolean;
    run: (item: T) => Promise<void>;
    delay?: (ms: number) => Promise<void>;
    tickMs?: number;
}
interface BatchPoolResult {
    done: number;
    failed: number;
    cancelled: number;
}
declare function runBatchPool<T extends PoolItem>(items: T[], opts: BatchPoolOptions<T>): Promise<BatchPoolResult>;

interface XfadeTransitionItem {
    id: string;
    name: string;
    description: string;
}
declare const ALL_XFADE_TRANSITIONS: XfadeTransitionItem[];

interface SystemRoute {
    id: string;
    parentId?: string | null;
    sort?: number | null;
    children?: SystemRoute[];
}
/** The minimum a node needs to be gated and nested by `filterMenuTree`. */
interface MenuNode {
    /** A capability code; `null`/absent means "any signed-in user". */
    requiredPermission?: string | null;
    children?: MenuNode[];
}

/** Validates external/internal menu URLs and rejects dangerous script/data protocols. */
declare function isSafeMenuUrl(url: string | null | undefined): boolean;
/**
 * Keep only the nodes the user may see.
 *
 * A group survives through its children: no visible child means no group, so a
 * filtered tree never carries an empty parent. A leaf survives through its own
 * gate, and a node without one is public to any signed-in user.
 *
 * `hasPermission` is injected rather than computed here, because resolving a
 * capability (wildcard, legacy alias) belongs to whoever owns the grant table.
 */
declare function filterMenuTree<T extends MenuNode>(nodes: T[], hasPermission: (capability: string) => boolean): T[];

declare function buildRouteTree<T extends SystemRoute>(flatRoutes: T[]): T[];

interface AccessContext {
    userId: string;
    issuer?: string;
    appId?: string;
    tenantId?: string;
    roles: readonly string[];
    permissions: readonly string[];
    isRoot: boolean;
}
interface ResourceScope {
    appId?: string;
    tenantId?: string;
    resourceType?: string;
    resourceId?: string;
    ownerId?: string;
}
interface AuditDecision {
    allowed: boolean;
    permission: string;
    reason: string;
    userId?: string;
    appId?: string;
    tenantId?: string;
    resourceType?: string;
    resourceId?: string;
}
interface AuthorizationOptions {
    aliases?: Record<string, readonly string[]>;
    onAuditDecision?: (decision: AuditDecision) => void;
}
declare class AuthorizationError extends Error {
    readonly code: "authz.forbidden";
    readonly status = 403;
    readonly permission: string;
    constructor(permission: string, message?: string);
}
interface PrincipalInput extends GrantClaims {
    userId?: string;
    id?: string;
    sub?: string;
    issuer?: string;
    appId?: string;
    tenantId?: string;
}
/**
 * Resolves a verified server principal into a normalized `AccessContext`.
 * Returns `null` (default-deny) if the principal is missing or has no user ID.
 */
declare function resolveAccessContext(principal: PrincipalInput | null | undefined, source?: {
    appId?: string;
    tenantId?: string;
    permissions?: readonly string[];
}): AccessContext | null;
/** Evaluates whether `ctx` is authorized for `permission` within optional `resource` scope. */
declare function can(ctx: AccessContext | null | undefined, permission: string, resource?: ResourceScope, options?: AuthorizationOptions): boolean;
declare function hasAny(ctx: AccessContext | null | undefined, permissions: readonly string[], resource?: ResourceScope, options?: AuthorizationOptions): boolean;
declare function hasAll(ctx: AccessContext | null | undefined, permissions: readonly string[], resource?: ResourceScope, options?: AuthorizationOptions): boolean;
/** Enforces authorization on a server boundary; throws `AuthorizationError` (403) on denial. */
declare function requirePermission(ctx: AccessContext | null | undefined, permission: string, resource?: ResourceScope, options?: AuthorizationOptions): AccessContext;

/**
 * Permission evaluation shared by every TM app.
 *
 * The capability catalog itself is app data (hub has 53 codes, satellites have
 * 43 — tenants and AI-provider codes are hub-only), so it stays in each app's
 * `shared/rbac.ts`. What must not differ is how a granted list is *evaluated*:
 * wildcard, exact match and legacy aliases have to behave the same in the
 * sidebar, the route guard and the API, or the menu offers what the server
 * refuses.
 */
interface ModulePermission {
    module: string;
    actions: string[];
}
/** Minimal route info needed to decide access — explicit permission, never inferred from path. */
interface RouteAccessEntry {
    id: string;
    requiredPermission?: string | null;
}
/**
 * Legacy grant (pre-v1.2 code) -> capabilities it satisfies.
 *
 * Dual-read window only (ARCHITECTURE §41 Phase 0.5). One-way on purpose: a new
 * capability never implies a legacy grant. Delete an entry once no stored role
 * or user grant uses the legacy code.
 */
declare const LEGACY_PERMISSION_ALIASES: Record<string, readonly string[]>;
/**
 * The single permission check: wildcard, exact capability, or legacy alias.
 * Client menu gating and server enforcement both call this so the menu can
 * never offer something the API rejects.
 */
declare function grantsCapability(permissions: readonly string[] | null | undefined, capability: string, aliases?: Record<string, readonly string[]>): boolean;
/** Full access: permissions contain module `*` with action `*` (e.g. seeded root role). */
declare function isFullAccessRole(permissions?: ModulePermission[] | null): boolean;
/** All routes allowed: allowedRoutes contains `*`. */
declare function hasAllRoutes(allowedRoutes?: string[] | null): boolean;
/** Flat `module.action` codes from `{ module, actions }` entries (the `*` module is skipped). */
declare function flattenPermissions(permissions?: ModulePermission[] | null): string[];
/**
 * Group flat permission codes (`apps.read`, `apps.logs.read`) back into
 * `{ module, actions }` entries. Split at the FIRST dot only — actions may
 * contain dots (e.g. `logs.read`).
 */
declare function groupFlatPermissions(flat?: string[] | null): ModulePermission[];
/**
 * The claims a grant check reads. Both token shapes in use are accepted:
 * hub tokens carry `roles: ['root', …]`, legacy locally-issued tokens carry
 * `role: 'root'`. Reading only one shape silently ignores the other's root
 * sessions.
 */
interface GrantClaims {
    role?: string;
    roles?: string[] | null;
    permissions?: string[] | null;
}
/** Root: the role name, or the `*` wildcard. Kept as claims-only so it stays pure. */
declare function isRootClaims(claims: GrantClaims | null | undefined): boolean;
/**
 * One capability check for a request: root short-circuits, then the shared
 * evaluator. Server routes and client menus call this so a menu can never offer
 * something the API refuses.
 */
declare function hasCapability(claims: GrantClaims | null | undefined, capability: string, aliases?: Record<string, readonly string[]>): boolean;
/** Any of `capabilities` granted. */
declare function hasAnyCapability(claims: GrantClaims | null | undefined, capabilities: string[]): boolean;
/** All of `capabilities` granted. */
declare function hasAllCapabilities(claims: GrantClaims | null | undefined, capabilities: string[]): boolean;
/**
 * A token belongs to exactly one app unless it is root/wildcard. Cross-app
 * grants are carried as explicit capabilities, never inferred.
 */
declare function canAccessApp(claims: GrantClaims | null | undefined, targetAppId: string, claimsAppId?: string): boolean;
/**
 * Accessible Routes are CALCULATED from role permissions + route.requiredPermission —
 * never stored as an independent authorization source (ARCHITECTURE §1/§4).
 *
 * - full-access role -> `['*']`
 * - route without requiredPermission -> accessible within the app (public scope)
 * - route with requiredPermission -> accessible iff the role grants that capability
 *
 * Evaluated through `grantsCapability`, so a legacy grant keeps its routes
 * instead of silently losing them when the role rows are re-seeded.
 */
declare function computeAccessibleRouteIds(routes: RouteAccessEntry[], permissions?: ModulePermission[] | null, aliases?: Record<string, readonly string[]>): string[];

interface RealisticFingerprint {
    os: 'windows' | 'macos' | 'linux';
    browser_type: string;
    browser_version: string;
    user_agent: string;
    screen_resolution: string;
    color_depth: number;
    hardware_concurrency: number;
    device_memory: number;
    languages: string;
    webrtc_mode: string;
    timezone_mode: string;
    timezone_val: string;
    geo_mode: string;
    canvas_mode: string;
    webgl_mode: string;
    webgl_vendor: string;
    webgl_renderer: string;
    audio_mode: string;
    client_rects_mode: string;
    fonts_mode: string;
}
declare function generateRealisticFingerprint(targetOs?: 'windows' | 'macos' | 'linux'): RealisticFingerprint;

declare function bufToB64url(buf: ArrayBuffer): string;
declare function b64urlToBuf(b64url: string): ArrayBuffer;

/**
 * Encoding helpers — pure, no DOM beyond `TextEncoder`/`btoa`/`atob`, which
 * exist in Node 18+ and every browser these apps target.
 *
 * This is the body of the two apps' `useEncoding` composable, unchanged: the
 * functions were already free of Vue and Nuxt, so they move here verbatim
 * rather than being rewritten.
 */
type HashAlgorithm = 'SHA-1' | 'SHA-256' | 'SHA-384' | 'SHA-512';
interface JwtDecoded {
    header: Record<string, unknown> | null;
    payload: Record<string, unknown> | null;
    signature: string;
    valid: boolean;
    error?: string;
}
interface JwtEncodeOptions {
    secret?: string;
    header?: Record<string, unknown>;
    algorithm?: 'HS256' | 'none';
}
/** Unicode-safe Base64 encode */
declare function encodeBase64(text: string): string;
/** Unicode-safe Base64 decode */
declare function decodeBase64(text: string): string;
declare function encodeUrl(text: string): string;
declare function decodeUrl(text: string): string;
declare function escapeHtml(text: string): string;
declare function unescapeHtml(text: string): string;
declare function encodeHex(text: string): string;
declare function decodeHex(text: string): string;
declare function encodeBinary(text: string): string;
declare function decodeBinary(text: string): string;
declare function rot13(text: string): string;
declare function reverseText(text: string): string;
declare function sha1(text: string): Promise<string>;
declare function sha256(text: string): Promise<string>;
declare function sha384(text: string): Promise<string>;
declare function sha512(text: string): Promise<string>;
/** Compact pure-TS MD5 (Web Crypto does not support MD5) */
declare function md5(text: string): string;
/** Encode JWT — HS256 (HMAC-SHA256) or unsigned (alg: none) */
declare function encodeJwt(payload: Record<string, unknown>, options?: JwtEncodeOptions): Promise<string>;
/** Decode JWT header/payload without signature verification */
declare function decodeJwt(token: string): JwtDecoded;
/**
 * Generate a cryptographically secure random key in hex format.
 * @param length Character length of the key (default 64, e.g. 32 for 16 bytes, 64 for 32 bytes).
 */
declare function generateHexKey(length?: number): string;
/** Backwards-compatible alias: the apps' composable exposed this name. */
declare const generateRandomKey: typeof generateHexKey;
/** Hash by algorithm name, including MD5 which Web Crypto does not provide. */
declare function runHash(algorithm: HashAlgorithm | 'MD5', text: string): Promise<string>;

/**
 * AI provider transfer (JSON / ENV / CSV).
 *
 * One canonical row shape is read from — and written to — all three formats so
 * an exported file can be re-imported without loss:
 *
 *   { provider, name, model, baseUrl, apiKey, enabled }
 *
 * Formats accepted on import:
 *   - JSON: tm-hub / tm-trading export envelopes (`{ connections }`), the
 *     FreeLLMAPI `{ keys }` shape, or a bare array.
 *   - ENV : dotenv text. Either the single-connection block
 *     (`AI_PROVIDER` + `AI_API_KEY` + `AI_BASE_URL` + `AI_MODEL`), or one block
 *     per provider (`OPENAI_API_KEY`, `OPENAI_BASE_URL`, `OPENAI_MODEL`, ...).
 *     A `PREFIX__<name>` segment keeps several accounts of one provider apart.
 *   - CSV : header row with provider/name/model/baseUrl/enabled/apiKey columns
 *     (aliases and any column order are accepted).
 *
 * Secrets only ever travel inside the file the operator picked; nothing here
 * logs or persists a key.
 */
type AiTransferFormat = 'json' | 'env' | 'csv';
interface AiTransferRow {
    provider: string;
    name: string;
    model: string;
    baseUrl: string;
    apiKey: string;
    enabled: boolean;
}
interface AiTransferIssue {
    /** Where the problem was found — a row number, a line or a CSV/JSON offset. */
    source: string;
    message: string;
}
interface AiTransferParseResult {
    rows: AiTransferRow[];
    errors: AiTransferIssue[];
    format: AiTransferFormat | null;
}
interface AiTransferParseOptions {
    format?: AiTransferFormat | null;
    fileName?: string;
    defaultModel?: string;
    /** Provider keys the current install knows (from the API catalogue). */
    knownProviders: string[];
    /** Where a provider with an explicit baseUrl but no known key lands. */
    customProviderKey?: string;
}
interface AiTransferMeta {
    appName: string;
    appId: string;
    includeSecrets: boolean;
}
declare const AI_TRANSFER_FORMATS: AiTransferFormat[];
/** Trim and strip one layer of matching quotes (`"sk-..."` / `'sk-...'`). */
declare function cleanTransferValue(value: unknown): string;
/** Best-effort format guess from the file extension, then the payload shape. */
declare function detectAiTransferFormat(text: string, fileName?: string): AiTransferFormat | null;
/**
 * Format decoding only: every row is cleaned, but the provider key is NOT
 * mapped or validated — callers that validate server-side (tm-trading's import
 * endpoint) send these rows straight through.
 */
declare function decodeAiTransfer(text: string, options?: {
    format?: AiTransferFormat | null;
    fileName?: string;
}): {
    rows: AiTransferRow[];
    errors: AiTransferIssue[];
    format: AiTransferFormat | null;
};
declare function parseAiTransfer(text: string, options: AiTransferParseOptions): AiTransferParseResult;
declare function serializeAiTransfer(rows: AiTransferRow[], format: AiTransferFormat, meta: AiTransferMeta): {
    content: string;
    fileName: string;
    mime: string;
};

/**
 * Error convention shared by the TM apps.
 *
 * Backend `createError` sends `statusMessage` = an i18n key (e.g.
 * `error.invalidCredentials`) and `message` = human-readable text for logs.
 * The frontend resolves the string a user should see with `getErrorMessage(err, t)`:
 *
 *   1. connection errors to TM-Hub, or a network failure;
 *   2. `statusMessage` used as an i18n key, when the table has it;
 *   3. known backend messages mapped to keys;
 *   4. otherwise a status-code default.
 *
 * `t` is a parameter, never imported. That is what lets a server route, a CLI or
 * a test resolve an error without a Vue app, and it keeps the package free of
 * i18n.
 */
type ApiErrorPayload = {
    name?: string;
    statusCode?: number;
    statusMessage?: string;
    data?: {
        message?: string;
        statusMessage?: string;
        statusCode?: number;
    };
    message?: string;
};
type Translate = (key: string) => string;
declare function getApiErrorStatus(err: unknown): number | undefined;
declare function isHubConnectionError(err: unknown): boolean;
declare function getErrorKey(err: unknown): string;
declare function getErrorMessage(err: unknown, t: Translate): string;
/**
 * PDF preset operations send `PDF_*` codes that have dedicated copy instead of
 * the generic status map. Kept beside `getErrorMessage` so both resolve an error
 * the same way; only these two codes take a different branch.
 */
declare function getPresetErrorMessage(err: unknown, t: Translate): string;

/**
 * Random generators — pure, backed by `crypto.getRandomValues`.
 *
 * `generateRandomKey` is not re-exported here: it is byte-for-byte the same
 * function as `generateHexKey` in `codec/encoding.ts`, and two exports of one
 * implementation in a single barrel is how the two copies drifted apart in the
 * apps. The batch helper imports it instead.
 */
interface PasswordOptions {
    length: number;
    upper: boolean;
    lower: boolean;
    digits: boolean;
    symbols: boolean;
    excludeAmbiguous: boolean;
}
interface UsernameOptions {
    style: 'word' | 'name' | 'handle' | 'email-like';
    length?: number;
    suffix?: boolean;
    domain?: string;
}
declare const DEFAULT_PASSWORD_OPTIONS: PasswordOptions;
declare function generatePassword(options?: Partial<PasswordOptions>): string;
declare function generatePin(length?: number): string;
declare function generateUuid(): string;
/** URL-safe random token (default 32 bytes → 43 chars) */
declare function generateToken(byteLength?: number): string;
declare function generateApiKey(prefix?: string): string;
declare function generateUsername(options?: UsernameOptions): string;
declare function generateEmail(): string;
declare function generateName(): string;
declare function generatePasswordBatch(count: number, options?: Partial<PasswordOptions>): string[];
declare function generateUsernameBatch(count: number, options?: UsernameOptions): string[];
/** Batch of hex keys. The single-key generator lives in `codec/encoding.ts`. */
declare function generateRandomKeyBatch(count: number, length?: number): string[];

type ProviderCategory = 'ai' | 'storage' | 'auth' | 'database' | 'notification';
type ProviderMaturity = 'stable' | 'beta' | 'experimental' | 'deprecated';
type ProviderCapabilityValue = boolean | 'conditional';
type ProviderCapabilities = Record<string, ProviderCapabilityValue>;
type ProviderConfigFieldType = 'text' | 'secret' | 'number' | 'boolean' | 'select' | 'url' | 'json';
interface ProviderConfigFieldOption {
    label: string;
    value: string;
}
interface ProviderConfigFieldSchema {
    key: string;
    label: string;
    type: ProviderConfigFieldType;
    required?: boolean;
    secret?: boolean;
    defaultValue?: unknown;
    options?: readonly ProviderConfigFieldOption[];
    description?: string;
    envVar?: string;
    placeholder?: string;
}
interface ProviderDescriptor {
    id: string;
    category: ProviderCategory;
    name: string;
    description?: string;
    website?: string;
    docsUrl?: string;
    protocol: string;
    adapterVersion?: string;
    configSchema: readonly ProviderConfigFieldSchema[];
    capabilities: ProviderCapabilities;
    maturity: ProviderMaturity;
    aliases?: readonly string[];
    deprecatedBy?: string;
}
type ProviderHealthStatus = 'configured' | 'credentials_valid' | 'reachable' | 'healthy' | 'capability_verified' | 'degraded' | 'offline' | 'auth_failed' | 'rate_limited' | 'unconfigured';
interface ProviderDiagnostics {
    status: ProviderHealthStatus;
    ok: boolean;
    checkedAt: string;
    latencyMs?: number;
    errorCode?: string;
    message?: string;
    details?: Record<string, unknown>;
}
type ConfigTrustLayer = 'defaults' | 'env' | 'app' | 'tenant' | 'user' | 'request';
type ProviderErrorCode = 'provider.not_found' | 'provider.duplicate' | 'provider.invalid_config' | 'provider.unsupported_capability' | 'provider.auth_failed' | 'provider.rate_limited' | 'provider.timeout' | 'provider.unavailable' | 'provider.secret_unavailable' | 'provider.policy_violation' | 'provider.unknown';
interface SecretResolverContext {
    category?: ProviderCategory;
    providerId?: string;
}
interface SecretResolver {
    resolve(ref: string, context?: SecretResolverContext): Promise<string | undefined> | string | undefined;
}
interface ProviderLogger {
    info?(message: string, meta?: Record<string, unknown>): void;
    warn?(message: string, meta?: Record<string, unknown>): void;
    error?(message: string, meta?: Record<string, unknown>): void;
}
interface ProviderContext {
    category: ProviderCategory;
    providerId: string;
    signal?: AbortSignal;
    secretResolver?: SecretResolver;
    logger?: ProviderLogger;
}
interface ProviderInstance {
    getCapabilities(): ProviderCapabilities;
    validateConfig?(): Promise<{
        valid: boolean;
        errors: string[];
    }> | {
        valid: boolean;
        errors: string[];
    };
    testConnection?(options?: {
        signal?: AbortSignal;
    }): Promise<ProviderDiagnostics>;
    healthCheck?(options?: {
        signal?: AbortSignal;
    }): Promise<ProviderDiagnostics>;
    dispose?(): Promise<void> | void;
}
type ProviderAdapterFactory<TConfig = Record<string, unknown>, TInstance extends ProviderInstance = ProviderInstance> = (config: TConfig, context: ProviderContext) => Promise<TInstance> | TInstance;
interface ProviderRegistrationOptions {
    replace?: boolean;
}

interface ProviderErrorOptions {
    providerId?: string;
    category?: ProviderCategory;
    retryable?: boolean;
    cause?: unknown;
}
declare class ProviderError extends Error {
    readonly code: ProviderErrorCode;
    readonly providerId?: string;
    readonly category?: ProviderCategory;
    readonly retryable: boolean;
    constructor(code: ProviderErrorCode, message: string, options?: ProviderErrorOptions);
    toJSON(): Record<string, unknown>;
}
declare class UnsupportedCapabilityError extends ProviderError {
    readonly capability: string;
    constructor(capability: string, options?: Omit<ProviderErrorOptions, 'retryable'> & {
        message?: string;
    });
}

/** Resolves secret references from a key-value environment map (server-only). */
declare function createEnvSecretResolver(env?: Record<string, string | undefined>): SecretResolver;
/** Resolves secret references from an explicit in-memory map (tests / controlled runtimes). */
declare function createMapSecretResolver(entries: Record<string, string | undefined> | ReadonlyMap<string, string>): SecretResolver;
/**
 * Recursively redacts secret fields, tokens, and authorization strings from
 * logs, diagnostics, and error payloads.
 */
declare function redactSecrets<T>(input: T, extraSecretKeys?: readonly string[], seen?: WeakSet<object>): T;
/** Redacts sensitive HTTP headers before logging or telemetry. */
declare function redactHeaders(headers: Record<string, string | undefined>): Record<string, string | undefined>;
/**
 * Guards against accidentally serializing secret fields into browser-visible
 * runtime config or public provider payloads.
 */
declare function assertNoSecretsInPublicConfig(config: Record<string, unknown>, schema: readonly ProviderConfigFieldSchema[]): void;

declare const CONFIG_LAYER_ORDER: readonly ConfigTrustLayer[];
interface ResolveConfigLayersOptions {
    layers: Partial<Record<ConfigTrustLayer, Record<string, unknown>>>;
    /** Keys marked as secrets (never overridable by user/request layers). */
    secretFields?: readonly string[];
    /** Keys marked as security/endpoint policy (never overridable by user/request layers). */
    policyFields?: readonly string[];
    /** Explicit allowlist of non-secret keys that user preferences may override. */
    allowUserFields?: readonly string[];
    /** Explicit allowlist of non-secret keys that per-request options may override. */
    allowRequestFields?: readonly string[];
}
interface ResolveConfigLayersResult {
    config: Record<string, unknown>;
    sources: Record<string, ConfigTrustLayer>;
    blockedOverrides: Array<{
        key: string;
        layer: ConfigTrustLayer;
        reason: string;
    }>;
}
/**
 * Merges configuration layers in deterministic precedence order while
 * preventing lower-trust layers (`user`, `request`) from overriding secrets,
 * security policy fields, or non-allowlisted keys.
 */
declare function resolveConfigLayers(options: ResolveConfigLayersOptions): ResolveConfigLayersResult;
/** Validates a config object against a `ProviderDescriptor`'s schema without exposing secret values. */
declare function validateProviderConfig(descriptor: Pick<ProviderDescriptor, 'configSchema'>, config: Record<string, unknown>): {
    valid: boolean;
    errors: string[];
};

interface ProviderRegistryOptions {
    onDeprecationWarning?: (message: string, info: {
        requestedId: string;
        targetId: string;
    }) => void;
}
interface ProviderListFilter {
    category?: ProviderCategory;
    maturity?: ProviderMaturity;
}
/**
 * Separates serializable provider metadata (`ProviderDescriptor`) from runtime
 * executable adapter factories (`ProviderAdapterFactory`).
 */
declare class ProviderRegistry {
    private readonly descriptors;
    private readonly adapters;
    private readonly aliases;
    private readonly onDeprecationWarning?;
    constructor(options?: ProviderRegistryOptions);
    registerDescriptor(descriptor: ProviderDescriptor, options?: ProviderRegistrationOptions): void;
    registerAdapter<TConfig = Record<string, unknown>, TInstance extends ProviderInstance = ProviderInstance>(id: string, factory: ProviderAdapterFactory<TConfig, TInstance>, options?: ProviderRegistrationOptions): void;
    register<TConfig = Record<string, unknown>, TInstance extends ProviderInstance = ProviderInstance>(descriptor: ProviderDescriptor, factory: ProviderAdapterFactory<TConfig, TInstance>, options?: ProviderRegistrationOptions): void;
    unregister(id: string): boolean;
    private resolveCanonicalId;
    getDescriptor(id: string): ProviderDescriptor | undefined;
    listDescriptors(filter?: ProviderListFilter): ProviderDescriptor[];
    hasAdapter(id: string): boolean;
    resolve<TConfig extends Record<string, unknown> = Record<string, unknown>, TInstance extends ProviderInstance = ProviderInstance>(id: string, config: TConfig, context?: Partial<ProviderContext>): Promise<TInstance>;
}

interface CategoryProviderNamespace {
    registerProvider<TConfig = Record<string, unknown>, TInstance extends ProviderInstance = ProviderInstance>(descriptor: ProviderDescriptor, factory?: ProviderAdapterFactory<TConfig, TInstance>, options?: ProviderRegistrationOptions): void;
    providers: {
        list(): ProviderDescriptor[];
        get(id: string): ProviderDescriptor | undefined;
        hasAdapter(id: string): boolean;
        resolve<TConfig extends Record<string, unknown> = Record<string, unknown>, TInstance extends ProviderInstance = ProviderInstance>(id: string, config: TConfig, context?: Partial<ProviderContext>): Promise<TInstance>;
    };
}
interface PlatformInstance {
    readonly registry: ProviderRegistry;
    readonly ai: CategoryProviderNamespace;
    readonly storage: CategoryProviderNamespace;
    readonly auth: CategoryProviderNamespace;
    readonly database: CategoryProviderNamespace;
    readonly notification: CategoryProviderNamespace;
}
declare function createPlatform(options?: ProviderRegistryOptions): PlatformInstance;

export { AI_TRANSFER_FORMATS, ALL_XFADE_TRANSITIONS, type AccessContext, type AiTransferFormat, type AiTransferIssue, type AiTransferMeta, type AiTransferParseOptions, type AiTransferParseResult, type AiTransferRow, type ApiErrorPayload, type AuditDecision, AuthorizationError, type AuthorizationOptions, type BatchPoolOptions, type BatchPoolResult, CONFIG_LAYER_ORDER, type CategoryProviderNamespace, type ClampedPagination, type ConfigTrustLayer, type CurrencyDisplayOptions, DEFAULT_PASSWORD_OPTIONS, type DisplayType, type GrantClaims, type HashAlgorithm, type JwtDecoded, type JwtEncodeOptions, LEGACY_PERMISSION_ALIASES, type LocalizedTextMap, type MenuNode, type ModulePermission, type NormalizePhoneOptions, type OrderLineMathInput, type OrderLinesSummary, type PaginationClampInput, type PasswordOptions, type PlatformInstance, type PoolItem, type PoolItemStatus, type PrincipalInput, type ProviderAdapterFactory, type ProviderCapabilities, type ProviderCapabilityValue, type ProviderCategory, type ProviderConfigFieldOption, type ProviderConfigFieldSchema, type ProviderConfigFieldType, type ProviderContext, type ProviderDescriptor, type ProviderDiagnostics, ProviderError, type ProviderErrorCode, type ProviderErrorOptions, type ProviderHealthStatus, type ProviderInstance, type ProviderListFilter, type ProviderLogger, type ProviderMaturity, type ProviderRegistrationOptions, ProviderRegistry, type ProviderRegistryOptions, type RealisticFingerprint, type ResolveConfigLayersOptions, type ResolveConfigLayersResult, type ResourceScope, type RouteAccessEntry, type SecretResolver, type SecretResolverContext, type SystemRoute, type TextStats, type Translate, UnsupportedCapabilityError, type UsernameOptions, type XfadeTransitionItem, assertNoSecretsInPublicConfig, b64urlToBuf, bufToB64url, buildRouteTree, calculateOrderLineTotal, can, canAccessApp, clampPagination, cleanImageUrl, cleanSpaces, cleanTransferValue, computeAccessibleRouteIds, countStats, createEnvSecretResolver, createInflight, createMapSecretResolver, createPlatform, decodeAiTransfer, decodeBase64, decodeBase64Safe, decodeBinary, decodeHex, decodeJwt, decodeUrl, decodeUrlSafe, detectAiTransferFormat, detectDisplayType, downloadFile, encodeBase64, encodeBase64Safe, encodeBinary, encodeHex, encodeJwt, encodeUrl, encodeUrlSafe, ensureForwardSlash, escapeHtml, escapeHtmlSafe, escapeRegExp, filterMenuTree, flattenPermissions, formatCurrencyAmount, formatDate, formatNumber, formatSeoTitle, formatTimeAgo, generateApiKey, generateEan13, generateEmail, generateHexKey, generateName, generatePassword, generatePasswordBatch, generatePin, generateRandomKey, generateRandomKeyBatch, generateRealisticFingerprint, generateToken, generateUsername, generateUsernameBatch, generateUuid, getApiErrorStatus, getErrorKey, getErrorMessage, getImage, getPresetErrorMessage, grantsCapability, groupFlatPermissions, hasAll, hasAllCapabilities, hasAllRoutes, hasAny, hasAnyCapability, hasCapability, isFullAccessRole, isHubConnectionError, isIconify, isImage, isRawSvg, isRootClaims, isSafeLocaleKey, isSafeMenuUrl, isSpecialImage, md5, minifySvg, normalizeLocalizedRecord, normalizePhoneDigits, normalizeRedirectFromPath, normalizeRedirectToPath, numberLines, parseAiTransfer, readCsv, readJson, redactHeaders, redactSecrets, removeDuplicateLines, removeEmptyLines, removeVietnameseAccents, requirePermission, resolveAccessContext, resolveConfigLayers, resolveLocalized, reverseCharacters, reverseLines, reverseText, rot13, runBatchPool, runHash, sanitizePublicHref, sanitizeSvg, serializeAiTransfer, sha1, sha256, sha384, sha512, slugify, sortLinesAsc, sortLinesDesc, summarizeOrderLines, toAlternatingCase, toCamelCase, toCapitalize, toCode, toConstantCase, toInverseCase, toKebabCase, toLowerCase, toNormalize, toPascalCase, toSentenceCase, toSlug, toSnakeCase, toUpperCase, unescapeHtml, unescapeHtmlSafe, validateProviderConfig };
