import { defineComponent as _defineComponent } from "vue";
import { resolveComponent as _resolveComponent, createVNode as _createVNode, createElementVNode as _createElementVNode, renderList as _renderList, Fragment as _Fragment, openBlock as _openBlock, createElementBlock as _createElementBlock, toDisplayString as _toDisplayString, createBlock as _createBlock } from "vue";
const _hoisted_1 = { class: "space-y-4" };
const _hoisted_2 = { class: "flex flex-wrap items-center justify-between gap-3" };
const _hoisted_3 = { class: "flex items-center gap-2 flex-1 min-w-[220px]" };
const _hoisted_4 = { class: "flex items-center gap-2" };
const _hoisted_5 = { class: "text-xs text-muted" };
const _hoisted_6 = {
  key: 0,
  class: "py-10 text-center border border-dashed border-default rounded-lg space-y-2"
};
const _hoisted_7 = { class: "text-sm font-medium" };
const _hoisted_8 = { class: "text-xs text-muted" };
const _hoisted_9 = {
  key: 1,
  class: "space-y-4"
};
const _hoisted_10 = { class: "flex items-center justify-between text-xs font-medium text-muted" };
const _hoisted_11 = { class: "space-y-2" };
import { computed, ref } from "vue";
import AIConnectionCard from "./AIConnectionCard.js";
const __sfc_main = /* @__PURE__ */ _defineComponent({
  __name: "AIProviderConnectionsPage",
  props: {
    groups: { type: Array, required: true },
    busyByConnection: { type: Object, required: false, default: () => ({}) },
    permissions: { type: null, required: false },
    connectLabel: { type: String, required: false, default: "Connect provider" },
    searchPlaceholder: { type: String, required: false, default: "Search connected providers or connections..." },
    emptyTitle: { type: String, required: false, default: "No AI providers connected" },
    emptyDescription: { type: String, required: false, default: "Connect a provider to configure credentials and models." }
  },
  emits: ["connect", "test", "view-models", "discover-models", "view-usage", "edit", "toggle-enabled", "share", "delete"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const search = ref("");
    const statusFilter = ref("all");
    const connectedGroups = computed(() => props.groups.filter((g) => g.connections.length > 0));
    const filteredGroups = computed(() => {
      const q = search.value.trim().toLowerCase();
      return connectedGroups.value.map((group) => {
        const connections = group.connections.filter((c) => {
          if (statusFilter.value === "enabled" && !c.enabled) return false;
          if (statusFilter.value === "disabled" && c.enabled) return false;
          if (!q) return true;
          return group.provider.name.toLowerCase().includes(q) || group.provider.id.toLowerCase().includes(q) || c.name.toLowerCase().includes(q) || c.baseUrl.toLowerCase().includes(q);
        });
        return { ...group, connections };
      }).filter((group) => group.connections.length > 0);
    });
    const totalProviders = computed(() => connectedGroups.value.length);
    const totalConnections = computed(
      () => connectedGroups.value.reduce((acc, g) => acc + g.connections.length, 0)
    );
    return (_ctx, _cache) => {
      const _component_UInput = _resolveComponent("UInput");
      const _component_UButton = _resolveComponent("UButton");
      return _openBlock(), _createElementBlock("div", _hoisted_1, [
        _createElementVNode("div", _hoisted_2, [
          _createElementVNode("div", _hoisted_3, [
            _createVNode(_component_UInput, {
              modelValue: search.value,
              "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => search.value = $event),
              class: "w-full",
              icon: "i-lucide-search",
              placeholder: __props.searchPlaceholder
            }, null, 8, ["modelValue", "placeholder"])
          ]),
          _createElementVNode("div", _hoisted_4, [
            (_openBlock(), _createElementBlock(
              _Fragment,
              null,
              _renderList(["all", "enabled", "disabled"], (tab) => {
                return _createVNode(_component_UButton, {
                  key: tab,
                  color: statusFilter.value === tab ? "primary" : "neutral",
                  variant: statusFilter.value === tab ? "soft" : "ghost",
                  size: "xs",
                  label: tab,
                  onClick: ($event) => statusFilter.value = tab
                }, null, 8, ["color", "variant", "label", "onClick"]);
              }),
              64
              /* STABLE_FRAGMENT */
            )),
            _createVNode(_component_UButton, {
              color: "primary",
              variant: "soft",
              size: "sm",
              icon: "i-lucide-plus",
              label: __props.connectLabel,
              onClick: _cache[1] || (_cache[1] = ($event) => emit("connect"))
            }, null, 8, ["label"])
          ])
        ]),
        _createElementVNode(
          "div",
          _hoisted_5,
          _toDisplayString(totalProviders.value) + " providers \xB7 " + _toDisplayString(totalConnections.value) + " connections ",
          1
          /* TEXT */
        ),
        filteredGroups.value.length === 0 ? (_openBlock(), _createElementBlock("div", _hoisted_6, [
          _createElementVNode(
            "div",
            _hoisted_7,
            _toDisplayString(__props.emptyTitle),
            1
            /* TEXT */
          ),
          _createElementVNode(
            "div",
            _hoisted_8,
            _toDisplayString(__props.emptyDescription),
            1
            /* TEXT */
          ),
          _createVNode(_component_UButton, {
            color: "primary",
            variant: "soft",
            size: "sm",
            label: __props.connectLabel,
            onClick: _cache[2] || (_cache[2] = ($event) => emit("connect"))
          }, null, 8, ["label"])
        ])) : (_openBlock(), _createElementBlock("div", _hoisted_9, [
          (_openBlock(true), _createElementBlock(
            _Fragment,
            null,
            _renderList(filteredGroups.value, (group) => {
              return _openBlock(), _createElementBlock("div", {
                key: group.provider.id,
                class: "space-y-2"
              }, [
                _createElementVNode("div", _hoisted_10, [
                  _createElementVNode(
                    "span",
                    null,
                    _toDisplayString(group.provider.name) + " (" + _toDisplayString(group.provider.family) + ")",
                    1
                    /* TEXT */
                  ),
                  _createElementVNode(
                    "span",
                    null,
                    _toDisplayString(group.connections.length),
                    1
                    /* TEXT */
                  )
                ]),
                _createElementVNode("div", _hoisted_11, [
                  (_openBlock(true), _createElementBlock(
                    _Fragment,
                    null,
                    _renderList(group.connections, (conn) => {
                      return _openBlock(), _createBlock(AIConnectionCard, {
                        key: conn.id,
                        connection: conn,
                        "supports-usage": group.provider.supportsUsage,
                        "busy-action": __props.busyByConnection[conn.id] ?? null,
                        permissions: __props.permissions,
                        onTest: _cache[3] || (_cache[3] = ($event) => emit("test", $event)),
                        onViewModels: _cache[4] || (_cache[4] = ($event) => emit("view-models", $event)),
                        onDiscoverModels: _cache[5] || (_cache[5] = ($event) => emit("discover-models", $event)),
                        onViewUsage: _cache[6] || (_cache[6] = ($event) => emit("view-usage", $event)),
                        onEdit: _cache[7] || (_cache[7] = ($event) => emit("edit", $event)),
                        onToggleEnabled: _cache[8] || (_cache[8] = ($event) => emit("toggle-enabled", $event)),
                        onShare: _cache[9] || (_cache[9] = ($event) => emit("share", $event)),
                        onDelete: _cache[10] || (_cache[10] = ($event) => emit("delete", $event))
                      }, null, 8, ["connection", "supports-usage", "busy-action", "permissions"]);
                    }),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])
              ]);
            }),
            128
            /* KEYED_FRAGMENT */
          ))
        ]))
      ]);
    };
  }
});
var stdin_default = __sfc_main;
export {
  stdin_default as default
};

