import { defineComponent as _defineComponent } from "vue";
import { resolveComponent as _resolveComponent, createVNode as _createVNode, createElementVNode as _createElementVNode, openBlock as _openBlock, createElementBlock as _createElementBlock, createCommentVNode as _createCommentVNode, toDisplayString as _toDisplayString, unref as _unref, renderList as _renderList, Fragment as _Fragment, createBlock as _createBlock, withCtx as _withCtx } from "vue";
const _hoisted_1 = { class: "space-y-3" };
const _hoisted_2 = { class: "flex items-center gap-2" };
const _hoisted_3 = {
  key: 0,
  class: "p-3 rounded-lg border border-default space-y-2"
};
const _hoisted_4 = { class: "flex justify-end gap-2" };
const _hoisted_5 = { class: "text-xs text-muted flex items-center justify-between" };
const _hoisted_6 = {
  key: 1,
  class: "py-8 text-center text-sm text-muted"
};
const _hoisted_7 = {
  key: 2,
  class: "py-6 text-center space-y-2"
};
const _hoisted_8 = { class: "text-sm text-error" };
const _hoisted_9 = {
  key: 3,
  class: "py-8 text-center text-sm text-muted"
};
const _hoisted_10 = {
  key: 4,
  class: "max-h-[380px] overflow-y-auto divide-y divide-default"
};
const _hoisted_11 = { class: "min-w-0" };
const _hoisted_12 = { class: "flex items-center gap-1.5 flex-wrap" };
const _hoisted_13 = { class: "font-mono text-xs font-medium truncate" };
const _hoisted_14 = {
  key: 0,
  class: "text-xs text-muted truncate"
};
const _hoisted_15 = { class: "flex items-center gap-1.5 shrink-0" };
const _hoisted_16 = {
  key: 0,
  class: "space-y-1"
};
const _hoisted_17 = { class: "text-xs text-error" };
import { onUnmounted, ref, watch } from "vue";
import StatusBadge from "./StatusBadge.js";
import { useCursorModelList } from "./useCursorModelList.js";
const __sfc_main = /* @__PURE__ */ _defineComponent({
  __name: "AIConnectionModelsModal",
  props: {
    open: { type: Boolean, required: true },
    connectionId: { type: String, required: true },
    connectionName: { type: String, required: true },
    providerId: { type: String, required: true },
    fetcher: { type: Function, required: true },
    title: { type: String, required: false, default: "Connection Models" },
    searchPlaceholder: { type: String, required: false, default: "Search model ID or name..." },
    loadMoreLabel: { type: String, required: false, default: "Load more" },
    emptyText: { type: String, required: false, default: "No models found" },
    refreshing: { type: Boolean, required: false, default: false }
  },
  emits: ["update:open", "discover", "set-default", "clear-default", "toggle-enabled", "delete-model", "add-manual"],
  setup(__props, { expose: __expose, emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const search = ref("");
    const manualOpen = ref(false);
    const manualId = ref("");
    const manualName = ref("");
    const sentinelEl = ref(null);
    const {
      items,
      total,
      hasMore,
      initialLoading,
      loadingMore,
      error,
      appendError,
      loadFirstPage,
      loadNextPage,
      abortActive
    } = useCursorModelList(props.fetcher, { limit: 50 });
    let searchTimer = null;
    let observer = null;
    function reload() {
      if (!props.connectionId) return;
      void loadFirstPage({ connectionId: props.connectionId, q: search.value.trim() || void 0 });
    }
    watch(
      () => [props.open, props.connectionId],
      ([isOpen]) => {
        if (isOpen) {
          search.value = "";
          reload();
        } else {
          abortActive();
        }
      },
      { immediate: true }
    );
    watch(search, () => {
      if (!props.open) return;
      if (searchTimer) clearTimeout(searchTimer);
      searchTimer = setTimeout(() => reload(), 250);
    });
    watch(sentinelEl, (el) => {
      observer?.disconnect();
      observer = null;
      if (!el || typeof IntersectionObserver === "undefined") return;
      observer = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting) && hasMore.value && !loadingMore.value) {
          void loadNextPage();
        }
      });
      observer.observe(el);
    });
    onUnmounted(() => {
      if (searchTimer) clearTimeout(searchTimer);
      observer?.disconnect();
      abortActive();
    });
    function submitManual() {
      const id = manualId.value.trim();
      if (!id) return;
      emit("add-manual", { id, displayName: manualName.value.trim() || void 0 });
      manualId.value = "";
      manualName.value = "";
      manualOpen.value = false;
    }
    __expose({ reload });
    return (_ctx, _cache) => {
      const _component_UInput = _resolveComponent("UInput");
      const _component_UButton = _resolveComponent("UButton");
      const _component_USwitch = _resolveComponent("USwitch");
      const _component_UModal = _resolveComponent("UModal");
      return _openBlock(), _createBlock(_component_UModal, {
        open: __props.open,
        title: `${__props.title} \u2014 ${__props.connectionName}`,
        "onUpdate:open": _cache[7] || (_cache[7] = ($event) => emit("update:open", $event))
      }, {
        body: _withCtx(() => [
          _createElementVNode("div", _hoisted_1, [
            _createElementVNode("div", _hoisted_2, [
              _createVNode(_component_UInput, {
                modelValue: search.value,
                "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => search.value = $event),
                class: "w-full",
                icon: "i-lucide-search",
                placeholder: __props.searchPlaceholder
              }, null, 8, ["modelValue", "placeholder"]),
              _createVNode(_component_UButton, {
                color: "neutral",
                variant: "ghost",
                size: "sm",
                icon: "i-lucide-refresh-cw",
                loading: __props.refreshing,
                onClick: _cache[1] || (_cache[1] = ($event) => emit("discover"))
              }, null, 8, ["loading"]),
              _createVNode(_component_UButton, {
                color: "primary",
                variant: "soft",
                size: "sm",
                icon: "i-lucide-plus",
                onClick: _cache[2] || (_cache[2] = ($event) => manualOpen.value = !manualOpen.value)
              })
            ]),
            manualOpen.value ? (_openBlock(), _createElementBlock("div", _hoisted_3, [
              _createVNode(_component_UInput, {
                modelValue: manualId.value,
                "onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => manualId.value = $event),
                class: "w-full",
                placeholder: "Model ID (e.g. gpt-4o)"
              }, null, 8, ["modelValue"]),
              _createVNode(_component_UInput, {
                modelValue: manualName.value,
                "onUpdate:modelValue": _cache[4] || (_cache[4] = ($event) => manualName.value = $event),
                class: "w-full",
                placeholder: "Display name (optional)"
              }, null, 8, ["modelValue"]),
              _createElementVNode("div", _hoisted_4, [
                _createVNode(_component_UButton, {
                  color: "neutral",
                  variant: "ghost",
                  size: "xs",
                  label: "Cancel",
                  onClick: _cache[5] || (_cache[5] = ($event) => manualOpen.value = false)
                }),
                _createVNode(_component_UButton, {
                  color: "primary",
                  variant: "soft",
                  size: "xs",
                  label: "Add",
                  onClick: submitManual
                })
              ])
            ])) : _createCommentVNode("v-if", true),
            _createElementVNode("div", _hoisted_5, [
              _createElementVNode(
                "span",
                null,
                _toDisplayString(__props.providerId) + " \xB7 " + _toDisplayString(_unref(total) ?? _unref(items).length) + " models",
                1
                /* TEXT */
              )
            ]),
            _unref(initialLoading) ? (_openBlock(), _createElementBlock("div", _hoisted_6, " Loading... ")) : _unref(error) ? (_openBlock(), _createElementBlock("div", _hoisted_7, [
              _createElementVNode(
                "div",
                _hoisted_8,
                _toDisplayString(_unref(error)),
                1
                /* TEXT */
              ),
              _createVNode(_component_UButton, {
                color: "neutral",
                variant: "ghost",
                size: "xs",
                label: "Retry",
                onClick: reload
              })
            ])) : _unref(items).length === 0 ? (_openBlock(), _createElementBlock(
              "div",
              _hoisted_9,
              _toDisplayString(__props.emptyText),
              1
              /* TEXT */
            )) : (_openBlock(), _createElementBlock("div", _hoisted_10, [
              (_openBlock(true), _createElementBlock(
                _Fragment,
                null,
                _renderList(_unref(items), (m) => {
                  return _openBlock(), _createElementBlock("div", {
                    key: m.id,
                    class: "flex items-center justify-between gap-2 py-2 px-1"
                  }, [
                    _createElementVNode("div", _hoisted_11, [
                      _createElementVNode("div", _hoisted_12, [
                        _createElementVNode(
                          "span",
                          _hoisted_13,
                          _toDisplayString(m.id),
                          1
                          /* TEXT */
                        ),
                        m.isDefault ? (_openBlock(), _createBlock(StatusBadge, {
                          key: 0,
                          label: "default",
                          color: "primary"
                        })) : _createCommentVNode("v-if", true),
                        _createVNode(StatusBadge, {
                          label: m.provenance,
                          color: "neutral"
                        }, null, 8, ["label"])
                      ]),
                      m.displayName && m.displayName !== m.id ? (_openBlock(), _createElementBlock(
                        "div",
                        _hoisted_14,
                        _toDisplayString(m.displayName),
                        1
                        /* TEXT */
                      )) : _createCommentVNode("v-if", true)
                    ]),
                    _createElementVNode("div", _hoisted_15, [
                      m.isDefault ? (_openBlock(), _createBlock(_component_UButton, {
                        key: 0,
                        color: "neutral",
                        variant: "ghost",
                        size: "xs",
                        label: "Unset",
                        onClick: _cache[6] || (_cache[6] = ($event) => emit("clear-default"))
                      })) : m.enabled ? (_openBlock(), _createBlock(_component_UButton, {
                        key: 1,
                        color: "primary",
                        variant: "soft",
                        size: "xs",
                        label: "Default",
                        onClick: ($event) => emit("set-default", m.id)
                      }, null, 8, ["onClick"])) : _createCommentVNode("v-if", true),
                      _createVNode(_component_USwitch, {
                        "model-value": m.enabled,
                        size: "xs",
                        "onUpdate:modelValue": ($event) => emit("toggle-enabled", { modelId: m.id, enabled: Boolean($event) })
                      }, null, 8, ["model-value", "onUpdate:modelValue"]),
                      _createVNode(_component_UButton, {
                        color: "error",
                        variant: "ghost",
                        size: "xs",
                        icon: "i-lucide-trash-2",
                        onClick: ($event) => emit("delete-model", m.id)
                      }, null, 8, ["onClick"])
                    ])
                  ]);
                }),
                128
                /* KEYED_FRAGMENT */
              )),
              _createElementVNode(
                "div",
                {
                  ref_key: "sentinelEl",
                  ref: sentinelEl,
                  class: "py-2 text-center"
                },
                [
                  _unref(appendError) ? (_openBlock(), _createElementBlock("div", _hoisted_16, [
                    _createElementVNode(
                      "div",
                      _hoisted_17,
                      _toDisplayString(_unref(appendError)),
                      1
                      /* TEXT */
                    ),
                    _createVNode(_component_UButton, {
                      color: "neutral",
                      variant: "ghost",
                      size: "xs",
                      label: "Retry",
                      onClick: _unref(loadNextPage)
                    }, null, 8, ["onClick"])
                  ])) : _unref(hasMore) ? (_openBlock(), _createBlock(_component_UButton, {
                    key: 1,
                    color: "neutral",
                    variant: "ghost",
                    size: "xs",
                    loading: _unref(loadingMore),
                    label: __props.loadMoreLabel,
                    onClick: _unref(loadNextPage)
                  }, null, 8, ["loading", "label", "onClick"])) : _createCommentVNode("v-if", true)
                ],
                512
                /* NEED_PATCH */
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

