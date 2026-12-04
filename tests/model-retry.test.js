const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const GenerationQueue = require("../generation-queue.js");
const MultiModel = require("../multi-model.js");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");

function loadFunction(name, next, scope) {
  const start = html.indexOf(`    ${name}`);
  const nextIndex = html.indexOf(`    ${next}`, start);
  const end = nextIndex < 0 ? html.indexOf("    async function generateForModel(", start) : nextIndex;
  const source = start < 0 ? "" : html.slice(start, end);
  const functionName = name.match(/function (\w+)/)[1];
  return new Function(...Object.keys(scope), `${source}\nreturn ${functionName};`)(...Object.values(scope));
}

test("retry click freezes the failed task, targets only that model, and ignores duplicate or stale clicks", () => {
  const parts = { actions: { appendChild(button) { this.button = button; } } };
  const panels = new Map([["failed", parts]]);
  const enqueued = [];
  const show = loadFunction("function addModelRetryButton(", "async function generateForModel(", {
    modelResultPanels: panels, GenerationQueue,
    document: { createElement: () => ({ setAttribute() {}, addEventListener(_event, handler) { this.click = handler; } }) },
    generationQueue: { enqueue: (...args) => enqueued.push(args) },
    updateModelRequestRecord() {}
  });
  const file = new File(["original"], "original.png", { type: "image/png" });
  const task = { comparisonId: "batch", selectedModels: ["failed", "success"], sourceImages: [file], sharedPayload: { prompt: "original", n: 2 } };
  show("failed", task);
  task.sharedPayload.prompt = "edited later";
  task.sourceImages.length = 0;
  const button = parts.actions.button;
  button.click();
  button.click();
  assert.equal(enqueued.length, 1);
  assert.equal(button.disabled, true);
  const [retry] = enqueued[0];
  assert.deepEqual(retry.selectedModels, ["failed"]);
  assert.equal(retry.sharedPayload.prompt, "original");
  assert.equal(retry.sharedPayload.n, 2);
  assert.equal(retry.sourceImages[0], file);
  assert.equal(retry.comparisonId, "batch");
  assert.equal(retry.retryPanel, parts);
  assert.equal(enqueued[0].length, 1);
  parts.retryPending = false;
  panels.set("failed", {});
  button.click();
  assert.equal(enqueued.length, 1);
});

test("retry worker updates only its existing panel and offers another retry on failure", async () => {
  const parts = { retryPending: true };
  let attempts = 0;
  const buttons = [];
  const statuses = [];
  const worker = loadFunction("async function runGenerationBatch(", "function archiveCompletedBatches(", {
    modelResultPanels: new Map([["failed", parts]]), MultiModel,
    MODEL_REQUEST_CONCURRENCY: 2,
    createModelComparison() { assert.fail("retry must not replace result panels"); },
    resetModelRequestRecords() { assert.fail("retry must not clear other request records"); },
    generateForModel: async (model, context) => {
      assert.equal(model, "failed");
      assert.equal(context.sharedPayload.prompt, "original");
      if (++attempts === 1) throw new Error("upstream failed");
      return { warnings: [] };
    },
    formatModelGenerationError: (_model, error) => error.message,
    setModelResultState() {},
    updateModelRequestRecord: (_model, update) => statuses.push(update.status),
    addModelRetryButton: (model) => buttons.push(model),
    renderHistory: async () => {}, showMessage() {}, archiveCompletedBatches() {}
  });
  const task = { selectedModels: ["failed"], retryPanel: parts, sharedPayload: { prompt: "original" }, sourceImages: [] };
  await worker(task);
  assert.deepEqual(buttons, ["failed"]);
  assert.equal(parts.retryPending, false);
  await worker(task);
  assert.equal(attempts, 2);
  assert.ok(statuses.includes("失败"));
  assert.ok(statuses.includes("已完成"));
});

test("editing the prompt does not discard the failed panel and its retry snapshot", () => {
  const update = loadFunction("function updateReadyPreviewState(", "function escapeHtml(", {
    catalogReady: true, generationBusy: false,
    canvasWrap: { querySelector: () => ({}) }
  });
  assert.doesNotThrow(() => update(new Event("input")));
});
