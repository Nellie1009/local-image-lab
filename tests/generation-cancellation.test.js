const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const MultiModel = require("../multi-model.js");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");

function loadRequestRunner(fetchImpl) {
  const source = html.slice(html.indexOf("    async function fetchWithRetry("), html.indexOf("    function getErrorText("));
  return new Function("MultiModel", "REQUEST_MAX_ATTEMPTS", "REQUEST_TIMEOUT_MS", "RETRYABLE_STATUS_CODES", "setPreviewState",
    `${source}; return fetchWithRetry;`)({ ...MultiModel, fetchWithTimeout: (url, options, timeout) => MultiModel.fetchWithTimeout(url, options, timeout, fetchImpl) }, 3, 180000, new Set([503]), () => {});
}

test("stopping a running request aborts its fetch and never retries it", async () => {
  let calls = 0;
  let signal;
  const request = loadRequestRunner(async (_url, options) => {
    calls += 1;
    signal = options.signal;
    return new Promise((_resolve, reject) => signal.addEventListener("abort", () => reject(signal.reason), { once: true }));
  });
  const controller = new AbortController();
  const pending = request("https://example.test", () => ({}), { signal: controller.signal, timeoutMs: 30 });
  controller.abort();
  await assert.rejects(pending, { name: "AbortError" });
  assert.equal(signal.aborted, true);
  assert.equal(calls, 1);
});

test("stopping during retry backoff prevents the next request", async () => {
  let calls = 0;
  const controller = new AbortController();
  const request = loadRequestRunner(async () => {
    calls += 1;
    return new Response("busy", { status: 503 });
  });
  await assert.rejects(request("https://example.test", () => ({}), {
    signal: controller.signal, onRetry() { controller.abort(); }
  }), { name: "AbortError" });
  assert.equal(calls, 1);
});

test("same-model status updates stay in their own batch", () => {
  const source = html.slice(html.indexOf("    function setModelResultStatus("), html.indexOf("    function createLocalRecordId("));
  const makePanel = () => ({ panel: { dataset: {} }, badge: {} });
  const first = makePanel();
  const second = makePanel();
  const update = new Function("modelResultPanels", `${source}; return setModelResultStatus;`)(new Map([["model", second]]));
  update("model", "已停止", "stopped", { panels: new Map([["model", first]]) });
  assert.equal(first.badge.textContent, "已停止");
  assert.equal(second.badge.textContent, undefined);
});

test("stop still reaches the response body after fetch has returned headers", async () => {
  const controller = new AbortController();
  let requestSignal;
  await MultiModel.fetchWithTimeout("https://example.test", { signal: controller.signal }, 1000, async (_url, options) => {
    requestSignal = options.signal;
    return new Response("headers received");
  });
  controller.abort();
  assert.equal(requestSignal.aborted, true);
});

test("stopping one model leaves other models and other batches running", async () => {
  const source = html.slice(html.indexOf("    async function runGenerationBatch("), html.indexOf("    function archiveCompletedBatches("));
  const calls = [];
  const events = [];
  const scope = {
    modelResultPanels: new Map(), MultiModel, MODEL_REQUEST_CONCURRENCY: 2,
    createModelComparison() {}, resetModelRequestRecords() {},
    generateForModel: async (model, context) => {
      calls.push([context.comparisonId, model]);
      if (context.comparisonId === "other") return { warnings: [] };
      await new Promise((_resolve, reject) => context.signal.addEventListener("abort", () => reject(context.signal.reason), { once: true }));
    },
    setModelResultState: (model, title, _detail, _tone, batch) => events.push([batch.id, model, title]),
    updateModelRequestRecord() {}, addModelRetryButton() {},
    formatModelGenerationError: (_model, error) => error.message,
    renderHistory: async () => {}, showMessage() {}, archiveCompletedBatches() {}
  };
  const worker = new Function(...Object.keys(scope), `${source}; return runGenerationBatch;`)(...Object.values(scope));
  const first = { comparisonId: "first", selectedModels: ["a", "b", "c"], sharedPayload: {}, sourceImages: [] };
  const other = { ...first, comparisonId: "other", selectedModels: ["a"] };
  const pending = worker(first);
  await worker(other);
  assert.ok(first.batch.controllers instanceof Map);
  const firstSignals = new Map();
  first.batch.controllers.forEach((controller, model) => firstSignals.set(model, controller.signal));
  first.batch.controllers.get("a").abort();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(firstSignals.get("b").aborted, false);
  assert.equal(firstSignals.get("c").aborted, false);
  first.batch.controllers.get("b").abort();
  first.batch.controllers.get("c").abort();
  await pending;
  assert.deepEqual(calls, [["first", "a"], ["first", "b"], ["other", "a"], ["first", "c"]]);
  assert.deepEqual(events.map(event => event[2]), ["已停止", "已停止", "已停止"]);
});

test("completed older batches are removed while the latest results and active models stay visible", () => {
  const start = html.indexOf("    function archiveCompletedBatches(");
  assert.ok(start >= 0, "a batch cleanup function must exist");
  const source = html.slice(start, html.indexOf("    function addModelRetryButton(", start));
  const makeBatch = (id, activeRuns = 0) => ({
    id, activeRuns, controllers: new Map(), records: new Map(),
    panels: new Map([["a", { panel: {} }], ["b", { panel: {} }]]),
    element: { removed: false, remove() { this.removed = true; } }
  });
  const old = makeBatch("old");
  const running = makeBatch("running", 1);
  running.controllers.set("b", new AbortController());
  const latest = makeBatch("latest");
  const unsaved = makeBatch("unsaved");
  unsaved.unsavedModels = new Set(["a"]);
  const batches = new Map([old, running, latest, unsaved].map(batch => [batch.id, batch]));
  const cleanup = new Function("generationBatches", "latestGenerationBatchId", `${source}; return archiveCompletedBatches;`)(batches, "latest");
  cleanup();
  assert.equal(old.element.removed, true);
  assert.equal(old.panels.size, 0);
  assert.equal(latest.element.removed, false);
  assert.equal(running.element.removed, false);
  assert.equal(running.panels.get("a").panel.hidden, true);
  assert.equal(running.panels.get("b").panel.hidden, false);
  assert.equal(unsaved.element.removed, false, "unpersisted images must remain downloadable");
  assert.equal(unsaved.panels.get("a").panel.hidden, false);
  assert.equal(unsaved.panels.get("b").panel.hidden, true);
  running.activeRuns = 0;
  running.controllers.clear();
  cleanup();
  assert.equal(running.element.removed, true);
  assert.equal(batches.has("old"), true, "archiving results must not discard request diagnostics");
});

test("a failed history write marks the model unsaved and a later successful write clears it", async () => {
  const start = html.indexOf("    async function saveModelHistory(");
  const end = html.indexOf("    function addHistorySaveRetryButton(", start);
  const source = html.slice(start, end < 0 ? html.indexOf("    function cleanPayload(", start) : end);
  let fail = true;
  const batch = { unsavedModels: new Set() };
  const scope = {
    saveHistoryRecords: async () => { if (fail) throw Object.assign(new Error("storage full"), { name: "QuotaExceededError" }); },
    setModelResultStatus() {}, getErrorText: error => error.message, addHistorySaveRetryButton() {}
  };
  const save = new Function(...Object.keys(scope), `${source}; return saveModelHistory;`)(...Object.values(scope));
  await save([], { model: "a" }, [], [], batch);
  assert.equal(batch.unsavedModels.has("a"), true);
  fail = false;
  await save([], { model: "a" }, [], [], batch);
  assert.equal(batch.unsavedModels.has("a"), false);
});
