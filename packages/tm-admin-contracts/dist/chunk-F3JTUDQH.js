// src/public/v1/helpers.ts
import { z } from "zod";
var PublicSitemapEntrySchema = z.object({
  url: z.string().min(1),
  lastModified: z.string().optional(),
  locale: z.string().optional()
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
  let cursor = byId.get(startId)?.parentId ?? null;
  while (cursor) {
    if (seen.has(cursor)) return true;
    seen.add(cursor);
    cursor = byId.get(cursor)?.parentId ?? null;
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
      cursor = allById.get(cursor)?.parentId ?? null;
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

export {
  PublicSitemapEntrySchema,
  buildPublicMenuTree,
  buildPublicCategoryTree,
  buildLocalizedPath
};
//# sourceMappingURL=chunk-F3JTUDQH.js.map