const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Adapters = require("../provider-adapters.js");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const mappings = require("../data/providers.json").providers.find((p) => p.id === "volcengine-ark").modelMappings;

test("reported slow image models have explicit ten-minute timeouts", () => {
  const providers = require("../data/providers.json").providers;
  const models = ["gpt-image-2.6-flare", "gpt-image-2.6-sunburst", "gpt-image-2.5-flare", "gpt-image-2.5-sunburst", "gpt-image-2",
    "gemini-3.1-flash-image", "gemini-3.1-flash-image-preview", "doubao-seedream-5-0-pro-260628"];
  for (const model of models) {
    const mapping = providers.flatMap(p => p.modelMappings).find(m => m.modelId === model);
    assert.equal(mapping.requestTimeoutMs, 600000, model);
  }
});

test("Seedream 5.5 passes its longer timeout to the actual request without changing other models", async () => {
  const source = html.slice(html.indexOf("    async function executeCandidateRequest("), html.indexOf("    async function createRequestTransport("));
  let timeout;
  const scope = {
    ProviderAdapters: Adapters,
    createRequestTransport: async (descriptor) => descriptor,
    recordRoutedRequest() {}, updateModelRequestRecord() {}, setModelResultState() {},
    fetchWithRetry: async (_url, options, context) => {
      assert.equal(JSON.parse(options().body).model, "doubao-seedream-5-5-261028");
      timeout = context.timeoutMs;
      return {};
    },
    parseImageResponse: async () => ({ data: [{ b64_json: "test-only" }] }),
    normalizeOpenAiImages: (images) => images
  };
  const execute = new Function(...Object.keys(scope), `${source};return executeCandidateRequest;`)(...Object.values(scope));
  const mapping = mappings.find((m) => m.modelId === "doubao-seedream-5-5-261028");
  await execute({ mapping, model: { id: mapping.modelId }, endpoint: { origin: "https://ark.cn-beijing.volces.com" },
    credential: { secret: "test-only", label: "test" }, provider: { name: "Ark" } },
  { prompt: "test" }, { sourceImages: [] }, { arkImageDataUrls: [] });
  assert.equal(timeout, 600000);
  assert.equal(mappings.find((m) => m.modelId === "doubao-seedream-4-5-251128").requestTimeoutMs, undefined);
});

test("request runner honors model timeout and does not replay a timed-out paid request", async () => {
  const source = html.slice(html.indexOf("    async function fetchWithRetry("), html.indexOf("    function wait("));
  let calls = 0;
  let observedTimeout;
  const scope = {
    REQUEST_MAX_ATTEMPTS: 3, REQUEST_TIMEOUT_MS: 180000, RETRYABLE_STATUS_CODES: new Set(),
    MultiModel: { fetchWithTimeout: async (_url, _options, timeout) => {
      calls += 1;
      observedTimeout = timeout;
      throw Object.assign(new Error("test timeout"), { name: "TimeoutError" });
    } }
  };
  const fetchWithRetry = new Function(...Object.keys(scope), `${source};return fetchWithRetry;`)(...Object.values(scope));
  await assert.rejects(fetchWithRetry("https://example.test", () => ({}), { timeoutMs: 600000 }), { name: "TimeoutError" });
  assert.equal(calls, 1);
  assert.equal(observedTimeout, 600000);
});

test("an explicit proxy timeout response is returned once rather than replaying the generation", async () => {
  const source = html.slice(html.indexOf("    async function fetchWithRetry("), html.indexOf("    function wait("));
  const retryCodesSource = html.match(/const RETRYABLE_STATUS_CODES = (new Set\(\[[^;]+);/)[1];
  let calls = 0;
  const scope = {
    REQUEST_MAX_ATTEMPTS: 3, REQUEST_TIMEOUT_MS: 180000,
    RETRYABLE_STATUS_CODES: new Function(`return ${retryCodesSource}`)(),
    MultiModel: { fetchWithTimeout: async () => { calls += 1; return new Response("upstream timeout", { status: 408 }); } },
    wait() { assert.fail("must not retry a proxy timeout"); },
    setPreviewState() { assert.fail("must not retry a proxy timeout"); }
  };
  const fetchWithRetry = new Function(...Object.keys(scope), `${source}; return fetchWithRetry;`)(...Object.values(scope));
  assert.equal((await fetchWithRetry("http://127.0.0.1:8766/__proxy", () => ({}))).status, 408);
  assert.equal(calls, 1);
});
