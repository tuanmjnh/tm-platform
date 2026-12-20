/**
 * Device credentials belong to one Hub, not to the app in general.
 *
 * A credential is a row in the issuing Hub's database. Pointing the app at a
 * different Hub (a local Supabase project, then Production) leaves a credential
 * behind that the new Hub has never seen, and sending it produces 401 on every
 * call — which the UI then reports as an expired session. The credential is not
 * corrupt; it is simply not this Hub's.
 *
 * Contract:
 *   - a stored credential is only offered to the origin and app id it was
 *     issued for (`credentialBelongsTo`),
 *   - a mismatched credential is reported as such instead of sent,
 *   - clearing is allowed ONLY on a definitive rejection by the matching Hub
 *     (`error.deviceUnauthorized` / `error.deviceExpired`), never on a network
 *     error, a 5xx, or a scope/permission refusal.
 */
interface DeviceCredentialRef {
    deviceId?: string;
    secret?: string;
    /** Hub base URL the credential was issued by. Absent on pre-scoping rows. */
    hubOrigin?: string;
    /** App id the credential was issued for. */
    appId?: string;
}
interface HubCredentialTarget {
    hubUrl?: string;
    appId?: string;
}
/** Hub origins compare without a trailing slash, case-insensitively. */
declare function normalizeOrigin(value: string | undefined): string;
/**
 * Does the stored credential belong to the Hub this build points at? Both
 * halves must match: right origin but another app id is a different satellite
 * and would be rejected the same way.
 */
declare function credentialBelongsTo(credential: DeviceCredentialRef | null | undefined, target: HubCredentialTarget | null | undefined): boolean;
/**
 * Which Hub rejection proves a credential is unusable there. Anything else —
 * timeouts, 5xx, 403 scope refusals, `notRoot` — leaves the credential alone:
 * those are conditions of the request, not of the credential.
 */
declare const TERMINAL_DEVICE_ERRORS: Set<string>;
declare function isTerminalDeviceRejection(statusCode: unknown, statusMessage: unknown): boolean;

interface ParsedAiError {
    cleanMessage: string;
    reasonCode: 'quota_exceeded' | 'invalid_key' | 'not_found' | 'server_overloaded' | 'timeout' | 'generic';
}
declare function parseUpstreamAiError(raw: string, status?: number): ParsedAiError;

declare const PAYMENT_METHODS: readonly ["cash", "banking", "cod", "card", "other"];
type PaymentMethod = typeof PAYMENT_METHODS[number];
declare const TRANSACTION_TYPES: readonly ["in", "out"];
type TransactionType = typeof TRANSACTION_TYPES[number];
declare const TRANSACTION_SOURCES: readonly ["pos", "portal", "admin", "import"];
type TransactionSource = typeof TRANSACTION_SOURCES[number];
declare const PARTNER_TYPES: readonly ["Customer", "Supplier", "Employee", "Other"];
type PartnerType = typeof PARTNER_TYPES[number];
declare const TRANSACTION_STATUSES: readonly ["pending", "completed", "failed"];
type TransactionStatus = typeof TRANSACTION_STATUSES[number];
declare const ORDER_STATUSES: readonly ["pending", "processing", "shipped", "completed", "cancelled"];
type OrderStatus = typeof ORDER_STATUSES[number];
declare const PURCHASE_ORDER_STATUSES: readonly ["draft", "ordered", "receiving", "pending", "completed", "cancelled"];
type PurchaseOrderStatus = typeof PURCHASE_ORDER_STATUSES[number];
declare const PAYMENT_STATUSES: readonly ["unpaid", "paid", "partial", "refunded"];
type PaymentStatus = typeof PAYMENT_STATUSES[number];
declare const REF_MODELS: readonly ["Order", "PurchaseOrder", "Other", "None"];
type RefModel = typeof REF_MODELS[number];
declare const PAYMENT_TYPES: readonly ["debt", "now", "partial"];
type PaymentType = typeof PAYMENT_TYPES[number];
declare const INVENTORY_TRANSACTION_TYPES: readonly ["import", "export", "return_in", "return_out", "transfer_in", "transfer_out", "adjustment_inc", "adjustment_dec"];
type InventoryTransactionType = typeof INVENTORY_TRANSACTION_TYPES[number];
declare const INVENTORY_REF_MODELS: readonly ["PurchaseOrder", "Order", "InventoryTransfer", "InventoryAdjustment"];
type InventoryRefModel = typeof INVENTORY_REF_MODELS[number];
declare const PAYMENT_GATEWAY_METHODS: readonly ["cod", "banking", "momo", "stripe", "paypal"];
type PaymentGatewayMethod = typeof PAYMENT_GATEWAY_METHODS[number];
declare const PAYMENT_GATEWAY_STATUSES: readonly ["pending", "processing", "success", "failed", "refunded", "expired"];
type PaymentGatewayStatus = typeof PAYMENT_GATEWAY_STATUSES[number];
declare const SYSTEM_ID: "000000000000000000000001";
declare const QUOTATION_STATUSES: readonly ["draft", "submitted", "quoted", "revision_requested", "confirmed", "converted", "rejected", "expired", "cancelled"];
type QuotationStatus = typeof QUOTATION_STATUSES[number];
declare const SHIPPING_CARRIERS: readonly ["viettel_post", "vnpost", "spx_express", "manual"];
type ShippingCarrierCode = typeof SHIPPING_CARRIERS[number];
declare const SHIPMENT_STATUSES: readonly ["ready_to_pick", "picking", "picked", "in_transit", "out_for_delivery", "delivered", "delivery_failed", "returning", "returned", "cancelled"];
type ShipmentStatus = typeof SHIPMENT_STATUSES[number];
declare const DELIVERY_MODES: readonly ["self", "carrier"];
type DeliveryMode = typeof DELIVERY_MODES[number];
declare const ORDER_TYPES: readonly ["retail", "project"];
type OrderType = typeof ORDER_TYPES[number];
declare const ORDER_LINE_STATUSES: readonly ["pending", "ordered", "received", "delivering", "delivered", "cancelled"];
type OrderLineStatus = typeof ORDER_LINE_STATUSES[number];
declare const STOP_STATUSES: readonly ["pending", "in_transit", "delivered", "failed"];
type StopStatus = typeof STOP_STATUSES[number];

interface MapEmbedExtractionResult {
    ok: boolean;
    url: string | null;
    extractedFromIframe: boolean;
    reason?: string;
}
interface GoogleMapsEmbedMeta {
    lat: number | null;
    lng: number | null;
    cid: string | null;
    ftid: string | null;
    placeName: string | null;
    query: string | null;
}
declare function isTrustedGoogleMapsEmbedUrl(raw: string): boolean;
declare function extractGoogleMapsEmbedUrl(input: string | null | undefined): MapEmbedExtractionResult;
declare function buildGoogleMapsSearchUrl(addressText: string): string;
declare function parseGoogleMapsEmbedMeta(embedUrl: string | null | undefined): GoogleMapsEmbedMeta;
declare function buildGoogleMapsOpenUrl(embedUrl: string | null | undefined, fallbackAddress?: string | null): string;
declare function migrateCompanyLegacyMapEmbed(companyObj: any): any;

/**
 * Calculates updates required to sync a flat list of items with a new tree structure.
 *
 * @param newTree The new tree structure (e.g., from drag-and-drop result).
 * @param originalItems The original flat list of items (containing current pid/sort).
 * @param options Configuration for field names.
 * @returns Array of update objects containing _id, pid, and sort.
 */
declare const getTreeChanges: (newTree: any[], originalItems: any[], options?: {
    id: string;
    pid: string;
    sort: string;
    children: string;
}) => any[];
/**
   * Builds a hierarchical tree from a flat list of items.
   *
   * @param items Flat array of items.
   * @param options Configuration for field names.
   * @returns Array of root nodes with nested children.
   */
declare const listToTree: (items: any[], options?: {
    id: string;
    pid: string;
    sort: string;
    children: string;
}) => any[];
/**
 * Flattens a hierarchical tree structure into a flat list.
 *
 * @param tree Array of root nodes with nested children.
 * @param options Configuration for field names.
 * @returns Flat array of items.
 */
declare const treeToList: (tree: any[], options?: {
    id: string;
    pid: string;
    children: string;
}) => any[];
/**
 * Flattens a tree into a list of options for a select menu.
 * Skips the excluded node and its children to prevent circular selection.
 *
 * @param tree The hierarchical tree structure.
 * @param options Configuration options.
 * @returns Array of option objects { label, value, ... }.
 */
declare const flattenTreeOptions: (tree: any[], options: {
    excludeId?: string | null;
    labelFn: (node: any) => string;
    valueFn?: (node: any) => any;
    children?: string;
    depth?: number;
    prefix?: string;
}) => any[];

export { DELIVERY_MODES, type DeliveryMode, type DeviceCredentialRef, type GoogleMapsEmbedMeta, type HubCredentialTarget, INVENTORY_REF_MODELS, INVENTORY_TRANSACTION_TYPES, type InventoryRefModel, type InventoryTransactionType, type MapEmbedExtractionResult, ORDER_LINE_STATUSES, ORDER_STATUSES, ORDER_TYPES, type OrderLineStatus, type OrderStatus, type OrderType, PARTNER_TYPES, PAYMENT_GATEWAY_METHODS, PAYMENT_GATEWAY_STATUSES, PAYMENT_METHODS, PAYMENT_STATUSES, PAYMENT_TYPES, PURCHASE_ORDER_STATUSES, type ParsedAiError, type PartnerType, type PaymentGatewayMethod, type PaymentGatewayStatus, type PaymentMethod, type PaymentStatus, type PaymentType, type PurchaseOrderStatus, QUOTATION_STATUSES, type QuotationStatus, REF_MODELS, type RefModel, SHIPMENT_STATUSES, SHIPPING_CARRIERS, STOP_STATUSES, SYSTEM_ID, type ShipmentStatus, type ShippingCarrierCode, type StopStatus, TERMINAL_DEVICE_ERRORS, TRANSACTION_SOURCES, TRANSACTION_STATUSES, TRANSACTION_TYPES, type TransactionSource, type TransactionStatus, type TransactionType, buildGoogleMapsOpenUrl, buildGoogleMapsSearchUrl, credentialBelongsTo, extractGoogleMapsEmbedUrl, flattenTreeOptions, getTreeChanges, isTerminalDeviceRejection, isTrustedGoogleMapsEmbedUrl, listToTree, migrateCompanyLegacyMapEmbed, normalizeOrigin, parseGoogleMapsEmbedMeta, parseUpstreamAiError, treeToList };
