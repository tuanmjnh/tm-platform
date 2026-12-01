import { ref } from "vue";
function useCursorModelList(fetcher, options = {}) {
  const items = ref([]);
  const total = ref(void 0);
  const nextCursor = ref(void 0);
  const hasMore = ref(false);
  const initialLoading = ref(false);
  const loadingMore = ref(false);
  const error = ref(null);
  const appendError = ref(null);
  let activeController = null;
  let lastQuery = null;
  function abortActive() {
    activeController?.abort();
    activeController = null;
  }
  async function loadFirstPage(query) {
    abortActive();
    const controller = new AbortController();
    activeController = controller;
    lastQuery = { ...query };
    initialLoading.value = true;
    error.value = null;
    appendError.value = null;
    try {
      const page = await fetcher({ ...query, limit: query.limit ?? options.limit ?? 50 }, controller.signal);
      if (controller.signal.aborted) return;
      items.value = page.items;
      nextCursor.value = page.nextCursor;
      hasMore.value = page.hasMore;
      total.value = page.total;
    } catch (err) {
      if (err?.name === "AbortError") return;
      error.value = String(err?.message || "Failed to load models");
    } finally {
      if (activeController === controller) {
        initialLoading.value = false;
      }
    }
  }
  async function loadNextPage() {
    if (!lastQuery || !hasMore.value || !nextCursor.value) return;
    if (initialLoading.value || loadingMore.value) return;
    const controller = new AbortController();
    activeController = controller;
    loadingMore.value = true;
    appendError.value = null;
    try {
      const page = await fetcher(
        { ...lastQuery, cursor: nextCursor.value, limit: lastQuery.limit ?? options.limit ?? 50 },
        controller.signal
      );
      if (controller.signal.aborted) return;
      const seen = new Set(items.value.map((i) => i.id));
      const fresh = page.items.filter((i) => !seen.has(i.id));
      items.value = [...items.value, ...fresh];
      nextCursor.value = page.nextCursor;
      hasMore.value = page.hasMore;
      if (page.total !== void 0) total.value = page.total;
    } catch (err) {
      if (err?.name === "AbortError") return;
      appendError.value = String(err?.message || "Failed to load more models");
    } finally {
      if (activeController === controller) {
        loadingMore.value = false;
      }
    }
  }
  return {
    items,
    total,
    nextCursor,
    hasMore,
    initialLoading,
    loadingMore,
    error,
    appendError,
    loadFirstPage,
    loadNextPage,
    abortActive
  };
}
export {
  useCursorModelList
};

