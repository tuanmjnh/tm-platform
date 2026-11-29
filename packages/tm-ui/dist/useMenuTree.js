import { computed, unref } from "vue";
import { filterMenuTree } from "@tuanmjnh/tm-core";
function useMenuTree(nodes, hasPermission) {
  return computed(() => filterMenuTree(unref(nodes), hasPermission));
}
export {
  useMenuTree
};

