"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  DELIVERY_MODES: () => DELIVERY_MODES,
  INVENTORY_REF_MODELS: () => INVENTORY_REF_MODELS,
  INVENTORY_TRANSACTION_TYPES: () => INVENTORY_TRANSACTION_TYPES,
  ORDER_LINE_STATUSES: () => ORDER_LINE_STATUSES,
  ORDER_STATUSES: () => ORDER_STATUSES,
  ORDER_TYPES: () => ORDER_TYPES,
  PARTNER_TYPES: () => PARTNER_TYPES,
  PAYMENT_GATEWAY_METHODS: () => PAYMENT_GATEWAY_METHODS,
  PAYMENT_GATEWAY_STATUSES: () => PAYMENT_GATEWAY_STATUSES,
  PAYMENT_METHODS: () => PAYMENT_METHODS,
  PAYMENT_STATUSES: () => PAYMENT_STATUSES,
  PAYMENT_TYPES: () => PAYMENT_TYPES,
  PURCHASE_ORDER_STATUSES: () => PURCHASE_ORDER_STATUSES,
  QUOTATION_STATUSES: () => QUOTATION_STATUSES,
  REF_MODELS: () => REF_MODELS,
  SHIPMENT_STATUSES: () => SHIPMENT_STATUSES,
  SHIPPING_CARRIERS: () => SHIPPING_CARRIERS,
  STOP_STATUSES: () => STOP_STATUSES,
  SYSTEM_ID: () => SYSTEM_ID,
  TERMINAL_DEVICE_ERRORS: () => TERMINAL_DEVICE_ERRORS,
  TRANSACTION_SOURCES: () => TRANSACTION_SOURCES,
  TRANSACTION_STATUSES: () => TRANSACTION_STATUSES,
  TRANSACTION_TYPES: () => TRANSACTION_TYPES,
  buildGoogleMapsOpenUrl: () => buildGoogleMapsOpenUrl,
  buildGoogleMapsSearchUrl: () => buildGoogleMapsSearchUrl,
  credentialBelongsTo: () => credentialBelongsTo,
  extractGoogleMapsEmbedUrl: () => extractGoogleMapsEmbedUrl,
  flattenTreeOptions: () => flattenTreeOptions,
  getTreeChanges: () => getTreeChanges,
  isTerminalDeviceRejection: () => isTerminalDeviceRejection,
  isTrustedGoogleMapsEmbedUrl: () => isTrustedGoogleMapsEmbedUrl,
  listToTree: () => listToTree,
  migrateCompanyLegacyMapEmbed: () => migrateCompanyLegacyMapEmbed,
  normalizeOrigin: () => normalizeOrigin,
  parseGoogleMapsEmbedMeta: () => parseGoogleMapsEmbedMeta,
  parseUpstreamAiError: () => parseUpstreamAiError,
  treeToList: () => treeToList
});
module.exports = __toCommonJS(index_exports);

// src/deviceCredentialScope.ts
function normalizeOrigin(value) {
  return String(value || "").trim().replace(/\/+$/, "").toLowerCase();
}
function credentialBelongsTo(credential, target) {
  const id = String(credential?.deviceId || "").trim();
  const secret = String(credential?.secret || "").trim();
  if (!id || !secret) return false;
  const origin = normalizeOrigin(target?.hubUrl);
  const appId = String(target?.appId || "").trim();
  if (!origin || !appId) return false;
  const storedOrigin = normalizeOrigin(credential?.hubOrigin);
  const storedAppId = String(credential?.appId || "").trim();
  if (!storedOrigin) return false;
  return storedOrigin === origin && storedAppId === appId;
}
var TERMINAL_DEVICE_ERRORS = /* @__PURE__ */ new Set([
  "error.deviceUnauthorized",
  "error.deviceExpired",
  "deviceUnauthorized",
  "deviceExpired"
]);
function isTerminalDeviceRejection(statusCode, statusMessage) {
  if (Number(statusCode) !== 401) return false;
  return TERMINAL_DEVICE_ERRORS.has(String(statusMessage || "").trim());
}

// src/aiError.ts
function cleanRawText(str) {
  let cleaned = str.replace(/^HTTP\s+\d+\s*[-—:]\s*/i, "");
  cleaned = cleaned.replace(/(?:For more information|To monitor your current usage)[\s\S]*$/i, "");
  cleaned = cleaned.replace(/https?:\/\/[^\s)]+/g, "");
  cleaned = cleaned.replace(/\s*\*\s*Quota exceed[^\n]*/i, "");
  cleaned = cleaned.replace(/\s+/g, " ").trim();
  return cleaned;
}
function extractCoreMessage(text) {
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      const msg = parsed?.error?.message || parsed?.message || Array.isArray(parsed) && parsed[0]?.error?.message;
      if (typeof msg === "string" && msg.trim()) {
        return cleanRawText(msg);
      }
    }
  } catch {
    const msgMatch = text.match(/"message"\s*:\s*"([^"\\]*(?:\\.[^"\\]*)*)"/);
    if (msgMatch && msgMatch[1]) {
      return cleanRawText(msgMatch[1].replace(/\\n/g, " ").replace(/\\"/g, '"'));
    }
  }
  return cleanRawText(text);
}
function parseUpstreamAiError(raw, status) {
  const text = String(raw || "").trim();
  const isQuota = status === 429 || /quota|rate[- ]?limit|resource[-_ ]exhausted|exceeded your current quota/i.test(text);
  if (isQuota) {
    return {
      reasonCode: "quota_exceeded",
      cleanMessage: extractCoreMessage(text) || "You have exceeded your current quota or rate limit."
    };
  }
  const isAuth = status === 401 || status === 403 || /unauthorized|forbidden|invalid[-_ ]api[-_ ]key|permission[-_ ]denied/i.test(text);
  if (isAuth) {
    return {
      reasonCode: "invalid_key",
      cleanMessage: extractCoreMessage(text) || "Invalid API key or unauthorized access."
    };
  }
  const isNotFound = status === 404 || /not[-_ ]found|model does not exist/i.test(text);
  if (isNotFound) {
    return {
      reasonCode: "not_found",
      cleanMessage: extractCoreMessage(text) || "The requested model was not found or is unavailable."
    };
  }
  const isOverload = status === 503 || status === 502 || /overloaded|temporarily unavailable|service unavailable/i.test(text);
  if (isOverload) {
    return {
      reasonCode: "server_overloaded",
      cleanMessage: extractCoreMessage(text) || "The AI service is temporarily overloaded or unavailable."
    };
  }
  const isTimeout = status === 408 || status === 504 || /timed?[- ]?out|timeout/i.test(text);
  if (isTimeout) {
    return {
      reasonCode: "timeout",
      cleanMessage: extractCoreMessage(text) || "Request timed out after 10 seconds."
    };
  }
  return {
    reasonCode: "generic",
    cleanMessage: extractCoreMessage(text) || text.slice(0, 200)
  };
}

// src/constants.ts
var PAYMENT_METHODS = ["cash", "banking", "cod", "card", "other"];
var TRANSACTION_TYPES = ["in", "out"];
var TRANSACTION_SOURCES = ["pos", "portal", "admin", "import"];
var PARTNER_TYPES = ["Customer", "Supplier", "Employee", "Other"];
var TRANSACTION_STATUSES = ["pending", "completed", "failed"];
var ORDER_STATUSES = ["pending", "processing", "shipped", "completed", "cancelled"];
var PURCHASE_ORDER_STATUSES = ["draft", "ordered", "receiving", "pending", "completed", "cancelled"];
var PAYMENT_STATUSES = ["unpaid", "paid", "partial", "refunded"];
var REF_MODELS = ["Order", "PurchaseOrder", "Other", "None"];
var PAYMENT_TYPES = ["debt", "now", "partial"];
var INVENTORY_TRANSACTION_TYPES = [
  "import",
  "export",
  "return_in",
  "return_out",
  "transfer_in",
  "transfer_out",
  "adjustment_inc",
  "adjustment_dec"
];
var INVENTORY_REF_MODELS = ["PurchaseOrder", "Order", "InventoryTransfer", "InventoryAdjustment"];
var PAYMENT_GATEWAY_METHODS = ["cod", "banking", "momo", "stripe", "paypal"];
var PAYMENT_GATEWAY_STATUSES = ["pending", "processing", "success", "failed", "refunded", "expired"];
var SYSTEM_ID = "000000000000000000000001";
var QUOTATION_STATUSES = [
  "draft",
  "submitted",
  "quoted",
  "revision_requested",
  "confirmed",
  "converted",
  "rejected",
  "expired",
  "cancelled"
];
var SHIPPING_CARRIERS = ["viettel_post", "vnpost", "spx_express", "manual"];
var SHIPMENT_STATUSES = [
  "ready_to_pick",
  "picking",
  "picked",
  "in_transit",
  "out_for_delivery",
  "delivered",
  "delivery_failed",
  "returning",
  "returned",
  "cancelled"
];
var DELIVERY_MODES = ["self", "carrier"];
var ORDER_TYPES = ["retail", "project"];
var ORDER_LINE_STATUSES = ["pending", "ordered", "received", "delivering", "delivered", "cancelled"];
var STOP_STATUSES = ["pending", "in_transit", "delivered", "failed"];

// src/mapsEmbed.ts
var TRUSTED_GOOGLE_MAPS_HOSTS = /* @__PURE__ */ new Set([
  "www.google.com",
  "maps.google.com",
  "google.com",
  "www.google.com.vn",
  "maps.google.com.vn"
]);
function isTrustedGoogleMapsEmbedUrl(raw) {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 2048) return false;
  if (/[<>]/.test(trimmed) || /[\r\n\0]/.test(trimmed)) return false;
  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return false;
  }
  if (parsed.protocol !== "https:") return false;
  if (parsed.username || parsed.password) return false;
  const host = parsed.hostname.toLowerCase();
  if (!TRUSTED_GOOGLE_MAPS_HOSTS.has(host)) return false;
  const pathname = parsed.pathname.toLowerCase();
  const isEmbedPath = pathname.startsWith("/maps/embed");
  const isOutputEmbed = (pathname === "/maps" || pathname.startsWith("/maps/")) && parsed.searchParams.get("output")?.toLowerCase() === "embed";
  return isEmbedPath || isOutputEmbed;
}
function extractGoogleMapsEmbedUrl(input) {
  if (input === null || input === void 0) {
    return { ok: true, url: null, extractedFromIframe: false };
  }
  const trimmed = String(input).trim();
  if (!trimmed) {
    return { ok: true, url: null, extractedFromIframe: false };
  }
  let candidate = trimmed;
  let extractedFromIframe = false;
  if (/<iframe\b/i.test(trimmed)) {
    const match = trimmed.match(/<iframe\b[^>]*\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)')/i);
    const extracted = (match?.[1] ?? match?.[2] ?? "").trim().replace(/&amp;/g, "&");
    if (!extracted) {
      return {
        ok: false,
        url: null,
        extractedFromIframe: true,
        reason: "Invalid Google Maps iframe snippet (missing src)"
      };
    }
    candidate = extracted;
    extractedFromIframe = true;
  } else if (/[<>]/.test(trimmed)) {
    return {
      ok: false,
      url: null,
      extractedFromIframe: false,
      reason: "Paste a valid HTTPS Google Maps Embed URL or iframe snippet"
    };
  }
  if (!isTrustedGoogleMapsEmbedUrl(candidate)) {
    return {
      ok: false,
      url: null,
      extractedFromIframe,
      reason: "URL must use HTTPS on Google Maps Embed (e.g. https://www.google.com/maps/embed?pb=...)"
    };
  }
  return {
    ok: true,
    url: new URL(candidate).toString(),
    extractedFromIframe
  };
}
function buildGoogleMapsSearchUrl(addressText) {
  const cleaned = addressText.trim();
  if (!cleaned) return "https://www.google.com/maps";
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(cleaned)}`;
}
function decodeBase64UrlUtf8(raw) {
  try {
    const normalized = raw.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(normalized.length + (4 - normalized.length % 4) % 4, "=");
    if (typeof atob === "function") {
      const binary = atob(padded);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      return new TextDecoder("utf-8", { fatal: false }).decode(bytes).trim() || null;
    }
    const nodeBuffer = globalThis.Buffer;
    if (nodeBuffer) {
      return nodeBuffer.from(padded, "base64").toString("utf8").trim() || null;
    }
  } catch {
    return null;
  }
  return null;
}
function parseLatLngPair(raw) {
  if (!raw) return null;
  const match = raw.trim().match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
  if (!match) return null;
  const lat = Number(match[1]);
  const lng = Number(match[2]);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  return { lat, lng };
}
function parseGoogleMapsEmbedMeta(embedUrl) {
  const empty = {
    lat: null,
    lng: null,
    cid: null,
    ftid: null,
    placeName: null,
    query: null
  };
  const extracted = extractGoogleMapsEmbedUrl(embedUrl);
  if (!extracted.ok || !extracted.url) return empty;
  let parsed;
  try {
    parsed = new URL(extracted.url);
  } catch {
    return empty;
  }
  let lat = null;
  let lng = null;
  let cid = null;
  let ftid = null;
  let placeName = null;
  let query = null;
  const pb = parsed.searchParams.get("pb");
  if (pb) {
    const lngMatch = pb.match(/!2d(-?\d+(?:\.\d+)?)/);
    const latMatch = pb.match(/!3d(-?\d+(?:\.\d+)?)/);
    if (latMatch && lngMatch) {
      const parsedLat = Number(latMatch[1]);
      const parsedLng = Number(lngMatch[1]);
      if (Number.isFinite(parsedLat) && Number.isFinite(parsedLng) && parsedLat >= -90 && parsedLat <= 90 && parsedLng >= -180 && parsedLng <= 180) {
        lat = parsedLat;
        lng = parsedLng;
      }
    }
    const ftidMatch = pb.match(/!1s(0x[0-9a-f]+(?::|%3a)0x[0-9a-f]+)/i);
    if (ftidMatch) {
      const normalizedFtid = ftidMatch[1].replace(/%3a/i, ":");
      ftid = normalizedFtid;
      const hexPart = normalizedFtid.split(":")[1];
      if (hexPart) {
        try {
          cid = BigInt(hexPart).toString(10);
        } catch {
          cid = null;
        }
      }
    }
    const b64NameMatch = pb.match(/!2z([A-Za-z0-9_-]+)/);
    if (b64NameMatch) {
      placeName = decodeBase64UrlUtf8(b64NameMatch[1]);
    } else {
      const plainNameMatch = pb.match(/!2s([^!]+)/);
      if (plainNameMatch) {
        try {
          placeName = decodeURIComponent(plainNameMatch[1].replace(/\+/g, " ")).trim() || null;
        } catch {
          placeName = plainNameMatch[1].trim() || null;
        }
      }
    }
  }
  const qParam = parsed.searchParams.get("q")?.trim() || null;
  if (qParam) {
    query = qParam;
    if (lat === null || lng === null) {
      const pair = parseLatLngPair(qParam);
      if (pair) {
        lat = pair.lat;
        lng = pair.lng;
      }
    }
  }
  if (lat === null || lng === null) {
    const llPair = parseLatLngPair(parsed.searchParams.get("ll")) || parseLatLngPair(parsed.searchParams.get("center"));
    if (llPair) {
      lat = llPair.lat;
      lng = llPair.lng;
    }
  }
  return { lat, lng, cid, ftid, placeName, query };
}
function buildGoogleMapsOpenUrl(embedUrl, fallbackAddress) {
  const meta = parseGoogleMapsEmbedMeta(embedUrl);
  if (meta.cid) {
    if (meta.lat !== null && meta.lng !== null) {
      return `https://maps.google.com/maps?ll=${meta.lat},${meta.lng}&z=17&cid=${meta.cid}`;
    }
    return `https://maps.google.com/?cid=${meta.cid}`;
  }
  if (meta.lat !== null && meta.lng !== null) {
    return `https://www.google.com/maps/search/?api=1&query=${meta.lat},${meta.lng}`;
  }
  if (meta.query) {
    return buildGoogleMapsSearchUrl(meta.query);
  }
  return buildGoogleMapsSearchUrl(fallbackAddress ?? "");
}
function migrateCompanyLegacyMapEmbed(companyObj) {
  if (!companyObj || typeof companyObj !== "object") return companyObj;
  const legacyRaw = typeof companyObj.mapEmbed === "string" ? companyObj.mapEmbed : "";
  const extractedLegacy = extractGoogleMapsEmbedUrl(legacyRaw);
  const legacyUrl = extractedLegacy.ok ? extractedLegacy.url : null;
  if (Array.isArray(companyObj.address)) {
    let appliedLegacy = false;
    const defaultIndex = companyObj.address.findIndex((a) => a?.isDefault);
    const fallbackIndex = defaultIndex >= 0 ? defaultIndex : 0;
    companyObj.address = companyObj.address.map((addr, idx) => {
      const rawMap = typeof addr?.mapEmbed === "string" ? addr.mapEmbed : "";
      const ex = extractGoogleMapsEmbedUrl(rawMap);
      let mapUrl = ex.ok ? ex.url || "" : "";
      if (!mapUrl && legacyUrl && !appliedLegacy && idx === fallbackIndex) {
        mapUrl = legacyUrl;
        appliedLegacy = true;
      }
      return {
        ...addr,
        mapEmbed: mapUrl
      };
    });
  }
  delete companyObj.mapEmbed;
  return companyObj;
}

// src/tree.ts
var getTreeChanges = (newTree, originalItems, options = { id: "_id", pid: "pid", sort: "sort", children: "children" }) => {
  const updates = [];
  const { id, pid, sort, children } = options;
  const normalizeId = (val) => {
    if (val && typeof val === "object") {
      if (val.$oid) return val.$oid;
      if (val._id) return normalizeId(val._id);
      return JSON.stringify(val);
    }
    return val;
  };
  const traverse = (nodes, parentId) => {
    nodes.forEach((node, index) => {
      const nodeNormalizedId = normalizeId(node[id]);
      const original = originalItems.find((item) => normalizeId(item[id]) === nodeNormalizedId);
      if (original) {
        const originalPid = normalizeId(original[pid]);
        const newPid = normalizeId(parentId);
        const newSort = index;
        const isPidChanged = (originalPid || null) !== (newPid || null);
        const isSortChanged = (original[sort] || 0) !== newSort;
        if (isPidChanged || isSortChanged) {
          updates.push({
            [id]: nodeNormalizedId,
            // Use normalized ID
            [pid]: newPid,
            // Use normalized parent ID
            [sort]: newSort
          });
        }
      }
      if (node[children]?.length) {
        traverse(node[children], node[id]);
      }
    });
  };
  traverse(newTree, null);
  return updates;
};
var listToTree = (items, options = { id: "_id", pid: "pid", sort: "sort", children: "children" }) => {
  const { id, pid, sort, children } = options;
  const map = /* @__PURE__ */ new Map();
  const normalizeId = (val) => {
    if (val && typeof val === "object") {
      if (val.$oid) return val.$oid;
      if (val._id) return normalizeId(val._id);
      return JSON.stringify(val);
    }
    return val;
  };
  items.forEach((item) => {
    const nodeNormalizedId = normalizeId(item[id]);
    if (nodeNormalizedId) map.set(nodeNormalizedId, { ...item, [children]: [] });
  });
  const tree = [];
  items.forEach((item) => {
    const nodeNormalizedId = normalizeId(item[id]);
    const node = map.get(nodeNormalizedId);
    if (!node) return;
    const parentId = normalizeId(item[pid]);
    if (parentId && map.has(parentId)) {
      map.get(parentId)[children].push(node);
    } else {
      tree.push(node);
    }
  });
  const sortNodes = (nodes) => {
    if (!nodes) return;
    nodes.sort((a, b) => (a[sort] || 0) - (b[sort] || 0));
    nodes.forEach((node) => {
      if (node[children]?.length) sortNodes(node[children]);
    });
  };
  sortNodes(tree);
  return tree;
};
var treeToList = (tree, options = { id: "_id", pid: "pid", children: "children" }) => {
  const { id, pid, children } = options;
  const list = [];
  const traverse = (nodes, parentId) => {
    nodes.forEach((node) => {
      const { [children]: childNodes, ...rest } = node;
      const item = {
        ...rest,
        [pid]: parentId
      };
      list.push(item);
      if (childNodes && childNodes.length > 0) {
        traverse(childNodes, node[id]);
      }
    });
  };
  traverse(tree, null);
  return list;
};
var flattenTreeOptions = (tree, options) => {
  const { excludeId, labelFn, valueFn = (n) => n._id, children = "children", depth = 0, prefix = "\u2014 " } = options;
  let result = [];
  for (const node of tree) {
    if (excludeId && String(node._id) === String(excludeId)) {
      continue;
    }
    result.push({
      label: `${prefix.repeat(depth)}${labelFn(node)}`,
      value: valueFn(node),
      original: node
    });
    if (node[children] && node[children].length > 0) {
      result = result.concat(flattenTreeOptions(node[children], { ...options, depth: depth + 1 }));
    }
  }
  return result;
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  DELIVERY_MODES,
  INVENTORY_REF_MODELS,
  INVENTORY_TRANSACTION_TYPES,
  ORDER_LINE_STATUSES,
  ORDER_STATUSES,
  ORDER_TYPES,
  PARTNER_TYPES,
  PAYMENT_GATEWAY_METHODS,
  PAYMENT_GATEWAY_STATUSES,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
  PAYMENT_TYPES,
  PURCHASE_ORDER_STATUSES,
  QUOTATION_STATUSES,
  REF_MODELS,
  SHIPMENT_STATUSES,
  SHIPPING_CARRIERS,
  STOP_STATUSES,
  SYSTEM_ID,
  TERMINAL_DEVICE_ERRORS,
  TRANSACTION_SOURCES,
  TRANSACTION_STATUSES,
  TRANSACTION_TYPES,
  buildGoogleMapsOpenUrl,
  buildGoogleMapsSearchUrl,
  credentialBelongsTo,
  extractGoogleMapsEmbedUrl,
  flattenTreeOptions,
  getTreeChanges,
  isTerminalDeviceRejection,
  isTrustedGoogleMapsEmbedUrl,
  listToTree,
  migrateCompanyLegacyMapEmbed,
  normalizeOrigin,
  parseGoogleMapsEmbedMeta,
  parseUpstreamAiError,
  treeToList
});
//# sourceMappingURL=index.cjs.map