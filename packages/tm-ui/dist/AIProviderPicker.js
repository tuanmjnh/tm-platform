import { defineComponent as _defineComponent } from "vue";
import { resolveComponent as _resolveComponent, createVNode as _createVNode, openBlock as _openBlock, createElementBlock as _createElementBlock, toDisplayString as _toDisplayString, renderList as _renderList, Fragment as _Fragment, createElementVNode as _createElementVNode, withCtx as _withCtx, createBlock as _createBlock } from "vue";
const _hoisted_1 = { class: "space-y-3" };
const _hoisted_2 = {
  key: 0,
  class: "py-6 text-center text-sm text-muted"
};
const _hoisted_3 = {
  key: 1,
  class: "py-6 text-center text-sm text-muted"
};
const _hoisted_4 = {
  key: 2,
  class: "max-h-[340px] overflow-y-auto divide-y divide-default"
};
const _hoisted_5 = { class: "min-w-0" };
const _hoisted_6 = { class: "font-medium text-sm truncate" };
const _hoisted_7 = { class: "text-xs text-muted truncate" };
import { computed, ref } from "vue";
const __sfc_main = /* @__PURE__ */ _defineComponent({
  __name: "AIProviderPicker",
  props: {
    open: { type: Boolean, required: true },
    providers: { type: Array, required: true },
    loading: { type: Boolean, required: false, default: false },
    title: { type: String, required: false, default: "Connect AI Provider" },
    searchPlaceholder: { type: String, required: false, default: "Search providers..." },
    emptyText: { type: String, required: false, default: "No matching providers found" },
    connectLabel: { type: String, required: false, default: "Connect" }
  },
  emits: ["update:open", "select"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const query = ref("");
    const filtered = computed(() => {
      const q = query.value.trim().toLowerCase();
      if (!q) return props.providers;
      return props.providers.filter(
        (p) => p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q) || p.family.toLowerCase().includes(q)
      );
    });
    return (_ctx, _cache) => {
      const _component_UInput = _resolveComponent("UInput");
      const _component_UButton = _resolveComponent("UButton");
      const _component_UModal = _resolveComponent("UModal");
      return _openBlock(), _createBlock(_component_UModal, {
        open: __props.open,
        title: __props.title,
        "onUpdate:open": _cache[1] || (_cache[1] = ($event) => emit("update:open", $event))
      }, {
        body: _withCtx(() => [
          _createElementVNode("div", _hoisted_1, [
            _createVNode(_component_UInput, {
              modelValue: query.value,
              "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => query.value = $event),
              class: "w-full",
              icon: "i-lucide-search",
              placeholder: __props.searchPlaceholder
            }, null, 8, ["modelValue", "placeholder"]),
            __props.loading ? (_openBlock(), _createElementBlock("div", _hoisted_2, " ... ")) : filtered.value.length === 0 ? (_openBlock(), _createElementBlock(
              "div",
              _hoisted_3,
              _toDisplayString(__props.emptyText),
              1
              /* TEXT */
            )) : (_openBlock(), _createElementBlock("div", _hoisted_4, [
              (_openBlock(true), _createElementBlock(
                _Fragment,
                null,
                _renderList(filtered.value, (p) => {
                  return _openBlock(), _createElementBlock("div", {
                    key: p.id,
                    class: "flex items-center justify-between gap-3 py-2.5 px-2 rounded hover:bg-elevated/60"
                  }, [
                    _createElementVNode("div", _hoisted_5, [
                      _createElementVNode(
                        "div",
                        _hoisted_6,
                        _toDisplayString(p.name),
                        1
                        /* TEXT */
                      ),
                      _createElementVNode(
                        "div",
                        _hoisted_7,
                        _toDisplayString(p.id) + " \xB7 " + _toDisplayString(p.family),
                        1
                        /* TEXT */
                      )
                    ]),
                    _createVNode(_component_UButton, {
                      color: "primary",
                      variant: "soft",
                      size: "xs",
                      label: __props.connectLabel,
                      onClick: ($event) => emit("select", p)
                    }, null, 8, ["label", "onClick"])
                  ]);
                }),
                128
                /* KEYED_FRAGMENT */
              ))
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

