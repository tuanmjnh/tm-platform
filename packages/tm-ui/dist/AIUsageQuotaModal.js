import { defineComponent as _defineComponent } from "vue";
import { openBlock as _openBlock, createBlock as _createBlock, createCommentVNode as _createCommentVNode, resolveComponent as _resolveComponent, createVNode as _createVNode, createElementVNode as _createElementVNode, createElementBlock as _createElementBlock, toDisplayString as _toDisplayString, renderList as _renderList, Fragment as _Fragment, normalizeStyle as _normalizeStyle, withCtx as _withCtx } from "vue";
const _hoisted_1 = { class: "space-y-4" };
const _hoisted_2 = { class: "flex items-center justify-between" };
const _hoisted_3 = {
  key: 0,
  class: "py-6 text-center text-sm text-muted"
};
const _hoisted_4 = {
  key: 1,
  class: "py-6 text-center space-y-1"
};
const _hoisted_5 = { class: "text-sm font-medium" };
const _hoisted_6 = {
  key: 0,
  class: "text-xs text-muted"
};
const _hoisted_7 = {
  key: 2,
  class: "py-6 text-center text-sm text-muted"
};
const _hoisted_8 = {
  key: 3,
  class: "space-y-3"
};
const _hoisted_9 = { class: "flex items-center justify-between text-sm" };
const _hoisted_10 = { class: "font-medium" };
const _hoisted_11 = { class: "text-xs text-muted" };
const _hoisted_12 = { class: "text-xs text-muted" };
const _hoisted_13 = { key: 0 };
const _hoisted_14 = { key: 1 };
const _hoisted_15 = { key: 2 };
const _hoisted_16 = { key: 3 };
const _hoisted_17 = {
  key: 0,
  class: "h-1.5 rounded bg-muted overflow-hidden"
};
const _hoisted_18 = { class: "text-xs text-muted" };
import StatusBadge from "./StatusBadge.js";
const __sfc_main = /* @__PURE__ */ _defineComponent({
  __name: "AIUsageQuotaModal",
  props: {
    open: { type: Boolean, required: true },
    connectionName: { type: String, required: true },
    snapshot: { type: [Object, null], required: true },
    loading: { type: Boolean, required: false, default: false },
    title: { type: String, required: false, default: "Quota & Usage" },
    unsupportedText: { type: String, required: false, default: "Not supported by this provider/API" },
    refreshLabel: { type: String, required: false, default: "Refresh" }
  },
  emits: ["update:open", "refresh"],
  setup(__props, { emit: __emit }) {
    const emit = __emit;
    function percentage(m) {
      if (typeof m.used !== "number" || typeof m.limit !== "number" || m.limit <= 0) return null;
      return Math.min(100, Math.round(m.used / m.limit * 100));
    }
    return (_ctx, _cache) => {
      const _component_UButton = _resolveComponent("UButton");
      const _component_UModal = _resolveComponent("UModal");
      return _openBlock(), _createBlock(_component_UModal, {
        open: __props.open,
        title: `${__props.title} \u2014 ${__props.connectionName}`,
        "onUpdate:open": _cache[1] || (_cache[1] = ($event) => emit("update:open", $event))
      }, {
        body: _withCtx(() => [
          _createElementVNode("div", _hoisted_1, [
            _createElementVNode("div", _hoisted_2, [
              __props.snapshot ? (_openBlock(), _createBlock(StatusBadge, {
                key: 0,
                label: __props.snapshot.status,
                color: __props.snapshot.status === "available" ? "success" : __props.snapshot.status === "unsupported" ? "neutral" : "warning"
              }, null, 8, ["label", "color"])) : _createCommentVNode("v-if", true),
              _createVNode(_component_UButton, {
                color: "neutral",
                variant: "ghost",
                size: "xs",
                icon: "i-lucide-refresh-cw",
                loading: __props.loading,
                label: __props.refreshLabel,
                onClick: _cache[0] || (_cache[0] = ($event) => emit("refresh"))
              }, null, 8, ["loading", "label"])
            ]),
            __props.loading ? (_openBlock(), _createElementBlock("div", _hoisted_3, "Loading...")) : !__props.snapshot || __props.snapshot.status === "unsupported" ? (_openBlock(), _createElementBlock("div", _hoisted_4, [
              _createElementVNode(
                "div",
                _hoisted_5,
                _toDisplayString(__props.unsupportedText),
                1
                /* TEXT */
              ),
              __props.snapshot?.message ? (_openBlock(), _createElementBlock(
                "div",
                _hoisted_6,
                _toDisplayString(__props.snapshot.message),
                1
                /* TEXT */
              )) : _createCommentVNode("v-if", true)
            ])) : __props.snapshot.metrics.length === 0 ? (_openBlock(), _createElementBlock(
              "div",
              _hoisted_7,
              _toDisplayString(__props.snapshot.message || __props.snapshot.status),
              1
              /* TEXT */
            )) : (_openBlock(), _createElementBlock("div", _hoisted_8, [
              (_openBlock(true), _createElementBlock(
                _Fragment,
                null,
                _renderList(__props.snapshot.metrics, (m) => {
                  return _openBlock(), _createElementBlock("div", {
                    key: m.key,
                    class: "p-3 rounded-lg border border-default space-y-1.5"
                  }, [
                    _createElementVNode("div", _hoisted_9, [
                      _createElementVNode(
                        "span",
                        _hoisted_10,
                        _toDisplayString(m.label),
                        1
                        /* TEXT */
                      ),
                      _createElementVNode(
                        "span",
                        _hoisted_11,
                        _toDisplayString(m.source),
                        1
                        /* TEXT */
                      )
                    ]),
                    _createElementVNode("div", _hoisted_12, [
                      m.used !== void 0 ? (_openBlock(), _createElementBlock(
                        "span",
                        _hoisted_13,
                        _toDisplayString(m.used),
                        1
                        /* TEXT */
                      )) : _createCommentVNode("v-if", true),
                      m.limit !== void 0 ? (_openBlock(), _createElementBlock(
                        "span",
                        _hoisted_14,
                        " / " + _toDisplayString(m.limit),
                        1
                        /* TEXT */
                      )) : _createCommentVNode("v-if", true),
                      m.unit ? (_openBlock(), _createElementBlock(
                        "span",
                        _hoisted_15,
                        _toDisplayString(m.unit),
                        1
                        /* TEXT */
                      )) : _createCommentVNode("v-if", true),
                      m.currency ? (_openBlock(), _createElementBlock(
                        "span",
                        _hoisted_16,
                        _toDisplayString(m.currency),
                        1
                        /* TEXT */
                      )) : _createCommentVNode("v-if", true)
                    ]),
                    percentage(m) !== null ? (_openBlock(), _createElementBlock("div", _hoisted_17, [
                      _createElementVNode(
                        "div",
                        {
                          class: "h-full bg-primary",
                          style: _normalizeStyle({ width: `${percentage(m)}%` })
                        },
                        null,
                        4
                        /* STYLE */
                      )
                    ])) : _createCommentVNode("v-if", true)
                  ]);
                }),
                128
                /* KEYED_FRAGMENT */
              )),
              _createElementVNode(
                "div",
                _hoisted_18,
                "Fetched at: " + _toDisplayString(__props.snapshot.fetchedAt),
                1
                /* TEXT */
              )
            ]))
          ])
        ]),
        _: 1
        /* STABLE */
      }, 8, ["open", "title"]);
    };
  }
});
var stdin_default = __sfc_main;
export {
  stdin_default as default
};

