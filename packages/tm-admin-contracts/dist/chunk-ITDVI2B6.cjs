"use strict";Object.defineProperty(exports, "__esModule", {value: true});// src/public/v1/helpers.ts
var _zod = require('zod');
var PublicSitemapEntrySchema = _zod.z.object({
  url: _zod.z.string().min(1),
  lastModified: _zod.z.string().optional(),
  locale: _zod.z.string().optional()
});
function buildPublicMenuTree(items) {
  const nodes = /* @__PURE__ */ new Map();
  const ordered = [...items].sort((a, b) => a.sortOrder - b.sortOrder);
  for (const item of ordered) {
    nodes.set(item.id, { ...item, children: [] });
  }
  const roots = [];
  for (const item of ordered) {
    const node = nodes.get(item.id);
    const parent = item.parentId && item.parentId !== item.id ? nodes.get(item.parentId) : void 0;
    if (parent) {
      parent.children.push(node);
    } else {
      roots.push(node);
    }
  }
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
    const parent = cat.parentId && cat.parentId !== cat.id ? nodes.get(cat.parentId) : void 0;
    if (parent) {
      parent.children.push(node);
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
//# sourceMappingURL=chunk-ITDVI2B6.cjs.map