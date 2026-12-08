"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }// src/public/v1/helpers.ts
var _zod = require('zod');
var PublicSitemapEntrySchema = _zod.z.object({
  url: _zod.z.string().min(1),
  lastModified: _zod.z.string().optional(),
  locale: _zod.z.string().optional()
});
function sanitizeSafeMenuHref(raw) {
  if (typeof raw !== "string") return "/";
  const trimmed = raw.trim();
  if (!trimmed || trimmed.startsWith("//")) return "/";
  if (/^(javascript|data|vbscript):/i.test(trimmed)) return "/";
  if (trimmed.startsWith("/") || trimmed.startsWith("#") || /^https?:\/\//i.test(trimmed) || /^mailto:/i.test(trimmed) || /^tel:/i.test(trimmed)) {
    return trimmed;
  }
  if (/^[a-zA-Z0-9][a-zA-Z0-9/_\-.?=&%#]*$/.test(trimmed) && !trimmed.includes(":")) {
    return `/${trimmed}`;
  }
  return "/";
}
function breaksCycle(startId, byId) {
  const seen = /* @__PURE__ */ new Set([startId]);
  let cursor = _nullishCoalesce(_optionalChain([byId, 'access', _ => _.get, 'call', _2 => _2(startId), 'optionalAccess', _3 => _3.parentId]), () => ( null));
  while (cursor) {
    if (seen.has(cursor)) return true;
    seen.add(cursor);
    cursor = _nullishCoalesce(_optionalChain([byId, 'access', _4 => _4.get, 'call', _5 => _5(cursor), 'optionalAccess', _6 => _6.parentId]), () => ( null));
  }
  return false;
}
function buildPublicMenuTree(items, options = {}) {
  if (!Array.isArray(items) || items.length === 0) return [];
  const includeDisabled = options.includeDisabled === true;
  const disabledIds = /* @__PURE__ */ new Set();
  const allById = /* @__PURE__ */ new Map();
  for (const item of items) {
    allById.set(item.id, item);
    if (!includeDisabled && (item.active === false || item.isVisible === false)) {
      disabledIds.add(item.id);
    }
  }
  const isDisabledOrUnderDisabled = (item) => {
    if (disabledIds.has(item.id)) return true;
    const visited = /* @__PURE__ */ new Set([item.id]);
    let cursor = item.parentId;
    while (cursor) {
      if (disabledIds.has(cursor)) return true;
      if (visited.has(cursor)) break;
      visited.add(cursor);
      cursor = _nullishCoalesce(_optionalChain([allById, 'access', _7 => _7.get, 'call', _8 => _8(cursor), 'optionalAccess', _9 => _9.parentId]), () => ( null));
    }
    return false;
  };
  const ordered = [...items].filter((item) => includeDisabled || !isDisabledOrUnderDisabled(item)).sort((a, b) => a.sortOrder - b.sortOrder);
  const nodes = /* @__PURE__ */ new Map();
  for (const item of ordered) {
    const cleanNode = {
      id: item.id,
      menuId: item.menuId,
      location: item.location,
      label: item.label,
      href: sanitizeSafeMenuHref(item.href),
      linkType: item.linkType,
      parentId: item.parentId,
      openInNewTab: item.openInNewTab,
      sortOrder: item.sortOrder,
      children: []
    };
    nodes.set(item.id, cleanNode);
  }
  const roots = [];
  for (const item of ordered) {
    const node = nodes.get(item.id);
    const hasParent = Boolean(item.parentId) && item.parentId !== item.id && nodes.has(item.parentId) && !breaksCycle(item.id, nodes);
    if (hasParent) {
      nodes.get(item.parentId).children.push(node);
    } else {
      roots.push(node);
    }
  }
  const sortTree = (branch) => {
    branch.sort((a, b) => a.sortOrder - b.sortOrder);
    for (const child of branch) {
      if (child.children.length > 0) sortTree(child.children);
    }
  };
  sortTree(roots);
  return roots;
}
function buildPublicCategoryTree(categories, type) {
  const filtered = type ? categories.filter((c) => c.type === type) : categories;
  const nodes = /* @__PURE__ */ new Map();
  for (const cat of filtered) {
    nodes.set(cat.id, { ...cat, children: [] });
  }
  const roots = [];
  for (const cat of filtered) {
    const node = nodes.get(cat.id);
    const hasParent = Boolean(cat.parentId) && cat.parentId !== cat.id && nodes.has(cat.parentId) && !breaksCycle(cat.id, nodes);
    if (hasParent) {
      nodes.get(cat.parentId).children.push(node);
    } else {
      roots.push(node);
    }
  }
  return roots;
}
function buildLocalizedPath(slugOrPath, locale, defaultLocale, urlStrategy = "prefix_except_default") {
  const cleanRaw = slugOrPath.trim();
  const basePath = cleanRaw === "" || cleanRaw === "/" ? "/" : cleanRaw.startsWith("/") ? cleanRaw : `/${cleanRaw}`;
  const cleanLocale = locale.trim().toLowerCase();
  const cleanDefault = defaultLocale.trim().toLowerCase();
  if (!cleanLocale) return basePath;
  if (urlStrategy === "query") {
    if (cleanLocale === cleanDefault) return basePath;
    const sep = basePath.includes("?") ? "&" : "?";
    return `${basePath}${sep}locale=${encodeURIComponent(cleanLocale)}`;
  }
  if (urlStrategy === "prefix_all") {
    return basePath === "/" ? `/${cleanLocale}` : `/${cleanLocale}${basePath}`;
  }
  if (cleanLocale === cleanDefault) return basePath;
  return basePath === "/" ? `/${cleanLocale}` : `/${cleanLocale}${basePath}`;
}






exports.PublicSitemapEntrySchema = PublicSitemapEntrySchema; exports.buildPublicMenuTree = buildPublicMenuTree; exports.buildPublicCategoryTree = buildPublicCategoryTree; exports.buildLocalizedPath = buildLocalizedPath;
//# sourceMappingURL=chunk-EFWI5RXZ.cjs.map