import { defineComponent as _defineComponent } from "vue";
import { toDisplayString as _toDisplayString, createElementVNode as _createElementVNode, createVNode as _createVNode, openBlock as _openBlock, createBlock as _createBlock, createCommentVNode as _createCommentVNode, createElementBlock as _createElementBlock } from "vue";
const _hoisted_1 = { class: "flex items-center justify-between gap-3 p-3 rounded-lg border border-default bg-default/50" };
const _hoisted_2 = { class: "min-w-0 space-y-1" };
const _hoisted_3 = { class: "flex items-center gap-2 flex-wrap" };
const _hoisted_4 = { class: "font-medium text-sm truncate" };
const _hoisted_5 = { class: "text-xs text-muted truncate" };
const _hoisted_6 = {
  key: 0,
  class: "font-mono text-highlighted"
};
const _hoisted_7 = { key: 1 };
const _hoisted_8 = { key: 2 };
const _hoisted_9 = { class: "flex items-center gap-1 shrink-0" };
import { computed } from "vue";
import AIConnectionActionsMenu from "./AIConnectionActionsMenu.js";
import StatusBadge from "./StatusBadge.js";
const __sfc_main = /* @__PURE__ */ _defineComponent({
  __name: "AIConnectionCard",
  props: {
    connection: { type: Object, required: true },
    supportsUsage: { type: Boolean, required: false, default: false },
    busyAction: { type: [String, null], required: false, default: null },
    permissions: { type: null, required: false }
  },
  emits: ["test", "view-models", "discover-models", "view-usage", "edit", "toggle-enabled", "share", "delete"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const healthColor = computed(() => {
      switch (props.connection.healthStatus) {
        case "connected":
          return "success";
        case "degraded":
        case "rate_limited":
          return "warning";
        case "offline":
        case "auth_failed":
          return "error";
        case "testing":
          return "info";
        default:
          return "neutral";
      }
    });
    return (_ctx, _cache) => {
      return _openBlock(), _createElementBlock("div", _hoisted_1, [
        _createElementVNode("div", _hoisted_2, [
          _createElementVNode("div", _hoisted_3, [
            _createElementVNode(
              "span",
              _hoisted_4,
              _toDisplayString(__props.connection.name),
              1
              /* TEXT */
            ),
            _createVNode(StatusBadge, {
              label: __props.connection.healthStatus,
              color: healthColor.value,
              loading: __props.busyAction === "test" || __props.connection.healthStatus === "testing"
            }, null, 8, ["label", "color", "loading"]),
            !__props.connection.enabled ? (_openBlock(), _createBlock(StatusBadge, {
              key: 0,
              label: "disabled",
              color: "neutral"
            })) : _createCommentVNode("v-if", true)
          ]),
          _createElementVNode("div", _hoisted_5, [
            __props.connection.defaultModelId ? (_openBlock(), _createElementBlock(
              "span",
              _hoisted_6,
              _toDisplayString(__props.connection.defaultModelId),
              1
              /* TEXT */
            )) : _createCommentVNode("v-if", true),
            __props.connection.defaultModelId ? (_openBlock(), _createElementBlock("span", _hoisted_7, " \xB7 ")) : _createCommentVNode("v-if", true),
            _createElementVNode(
              "span",
              null,
              _toDisplayString(__props.connection.baseUrl),
              1
              /* TEXT */
            ),
            __props.connection.latencyMs !== void 0 ? (_openBlock(), _createElementBlock(
              "span",
              _hoisted_8,
              " \xB7 " + _toDisplayString(__props.connection.latencyMs) + "ms",
              1
              /* TEXT */
            )) : _createCommentVNode("v-if", true)
          ])
        ]),
        _createElementVNode("div", _hoisted_9, [
          _createVNode(AIConnectionActionsMenu, {
            enabled: __props.connection.enabled,
            "supports-usage": __props.supportsUsage,
            "busy-action": __props.busyAction,
            permissions: __props.permissions,
            onTest: _cache[0] || (_cache[0] = ($event) => emit("test", __props.connection.id)),
            onViewModels: _cache[1] || (_cache[1] = ($event) => emit("view-models", __props.connection.id)),
            onDiscoverModels: _cache[2] || (_cache[2] = ($event) => emit("discover-models", __props.connection.id)),
            onViewUsage: _cache[3] || (_cache[3] = ($event) => emit("view-usage", __props.connection.id)),
            onEdit: _cache[4] || (_cache[4] = ($event) => emit("edit", __props.connection.id)),
            onToggleEnabled: _cache[5] || (_cache[5] = ($event) => emit("toggle-enabled", __props.connection.id)),
            onShare: _cache[6] || (_cache[6] = ($event) => emit("share", __props.connection.id)),
            onDelete: _cache[7] || (_cache[7] = ($event) => emit("delete", __props.connection.id))
          }, null, 8, ["enabled", "supports-usage", "busy-action", "permissions"])
        ])
      ]);
    };
  }
});
var stdin_default = __sfc_main;
export {
  stdin_default as default
};

