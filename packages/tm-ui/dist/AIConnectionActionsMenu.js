import { defineComponent as _defineComponent } from "vue";
import { resolveComponent as _resolveComponent, createVNode as _createVNode, withCtx as _withCtx, openBlock as _openBlock, createBlock as _createBlock } from "vue";
import { computed } from "vue";
const __sfc_main = /* @__PURE__ */ _defineComponent({
  __name: "AIConnectionActionsMenu",
  props: {
    enabled: { type: Boolean, required: true },
    supportsUsage: { type: Boolean, required: false, default: false },
    busyAction: { type: [String, null], required: false, default: null },
    permissions: { type: Object, required: false, default: () => ({
      test: true,
      viewModels: true,
      discoverModels: true,
      viewUsage: true,
      edit: true,
      toggleEnabled: true,
      share: false,
      delete: true
    }) },
    labels: { type: Object, required: false, default: () => ({}) }
  },
  emits: ["test", "view-models", "discover-models", "view-usage", "edit", "toggle-enabled", "share", "delete"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const menuItems = computed(() => {
      const primary = [];
      if (props.permissions.test !== false) {
        primary.push({
          label: props.labels.test || "Test connection",
          icon: "i-lucide-plug-zap",
          disabled: Boolean(props.busyAction),
          onSelect: () => emit("test")
        });
      }
      if (props.permissions.viewModels !== false) {
        primary.push({
          label: props.labels.viewModels || "View / manage models",
          icon: "i-lucide-cpu",
          onSelect: () => emit("view-models")
        });
      }
      if (props.permissions.discoverModels !== false) {
        primary.push({
          label: props.labels.discoverModels || "Fetch / refresh all models",
          icon: "i-lucide-refresh-cw",
          disabled: Boolean(props.busyAction),
          onSelect: () => emit("discover-models")
        });
      }
      if (props.permissions.viewUsage !== false) {
        primary.push({
          label: props.labels.viewUsage || "Check quota / usage",
          icon: "i-lucide-gauge",
          disabled: !props.supportsUsage,
          onSelect: () => emit("view-usage")
        });
      }
      const secondary = [];
      if (props.permissions.edit !== false) {
        secondary.push({
          label: props.labels.edit || "Edit connection",
          icon: "i-lucide-pencil",
          onSelect: () => emit("edit")
        });
      }
      if (props.permissions.toggleEnabled !== false) {
        secondary.push({
          label: props.enabled ? props.labels.disable || "Disable" : props.labels.enable || "Enable",
          icon: props.enabled ? "i-lucide-pause-circle" : "i-lucide-play-circle",
          onSelect: () => emit("toggle-enabled")
        });
      }
      if (props.permissions.share) {
        secondary.push({
          label: props.labels.share || "Share / manage grants",
          icon: "i-lucide-share-2",
          onSelect: () => emit("share")
        });
      }
      if (props.permissions.delete !== false) {
        secondary.push({
          label: props.labels.delete || "Delete",
          icon: "i-lucide-trash-2",
          color: "error",
          onSelect: () => emit("delete")
        });
      }
      return [primary, secondary].filter((group) => group.length > 0);
    });
    return (_ctx, _cache) => {
      const _component_UButton = _resolveComponent("UButton");
      const _component_UDropdownMenu = _resolveComponent("UDropdownMenu");
      return _openBlock(), _createBlock(_component_UDropdownMenu, { items: menuItems.value }, {
        default: _withCtx(() => [
          _createVNode(_component_UButton, {
            color: "neutral",
            variant: "ghost",
            size: "xs",
            icon: "i-lucide-ellipsis-vertical",
            loading: Boolean(__props.busyAction),
            "aria-label": "Connection actions"
          }, null, 8, ["loading"])
        ]),
        _: 1
        /* STABLE */
      }, 8, ["items"]);
    };
  }
});
var stdin_default = __sfc_main;
export {
  stdin_default as default
};

