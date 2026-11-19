const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const Catalog = require("../provider-catalog.js");

const readJson = (name) => JSON.parse(
  fs.readFileSync(path.join(__dirname, "..", "data", name), "utf8")
);

function readCatalogs() {
  return {
    providers: readJson("providers.json"),
    models: readJson("models.json"),
    pricing: readJson("pricing.json")
  };
}

test("file pages load the bundled public catalog without fetching local JSON", async () => {
  const context = { location: { protocol: "file:" }, ImageLabCatalogData: readCatalogs() };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", "provider-catalog.js"), "utf8"), context);
  let calls = 0;
  const index = await context.ProviderCatalog.loadCatalogs(async () => {
    calls += 1;
    throw new TypeError("Failed to fetch");
  });
  assert.equal(calls, 0);
  assert.equal(index.modelsById.size, 16);
  assert.equal(index.providersById.size, 2);
});

test("the file-page catalog bundle stays identical to the three public JSON catalogs", () => {
  const bundle = require("../catalog-data.js");
  assert.deepEqual(bundle, readCatalogs());
});

test("the catalogs contain the configured 12API and Ark image models", () => {
  const raw = readCatalogs();
  assert.deepEqual(Catalog.validateCatalogs(raw), []);
  assert.deepEqual(
    raw.models.models.map((model) => model.id),
    [
      "gpt-image-2.6-flare",
      "gpt-image-2.6-sunburst",
      "gpt-image-2.5-flare",
      "gpt-image-2.5-sunburst",
      "gpt-image-2",
      "gemini-nano-banana-2.1",
      "gemini-3.1-flash-lite-image",
      "gemini-2.5-flash-image",
      "gemini-3-pro-image",
      "gemini-3-pro-image-preview",
      "gemini-3.1-flash-image",
      "gemini-3.1-flash-image-preview",
      "doubao-seedream-4-5-251128",
      "doubao-seedream-5-0-260128",
      "doubao-seedream-5-0-pro-260628",
      "doubao-seedream-5-5-261028"
    ]
  );
});

test("every model has at least one platform mapping and a default price group", () => {
  const index = Catalog.createCatalogIndex(readCatalogs());
  for (const model of index.modelsById.values()) {
    assert.ok(index.mappingsByModelId.get(model.id)?.length, `${model.id} mapping`);
    const hasDefaultPrice = index.mappingsByModelId.get(model.id).some((mapping) =>
      index.pricesByProviderModel.get(`${mapping.providerId}:${model.id}`)?.groupsById.has("default")
    );
    assert.equal(hasDefaultPrice, true, `${model.id} default price`);
  }
});

test("Seedream 5.5 exposes supported resolution, transparency and edit limits", () => {
  const catalog = Catalog.createCatalogIndex(readCatalogs());
  const config = Catalog.createModelConfigMap(catalog)["doubao-seedream-5-5-261028"];
  assert.ok(config);
  assert.deepEqual(config.sizes, ["2K", "1K", "1.5K"]);
  assert.deepEqual(config.counts, ["1"]);
  assert.deepEqual(config.formats, ["png", "jpeg"]);
  assert.deepEqual(config.backgrounds, ["auto", "opaque", "transparent"]);
  assert.equal(config.supportsEdit, true);
  assert.equal(config.editMaxImages, 10);
  assert.equal(config.editMaxSizeMb, 30);
  const mapping = catalog.mappingsByModelId.get("doubao-seedream-5-5-261028")[0];
  assert.equal(mapping.providerId, "volcengine-ark");
  assert.equal(mapping.supportsOutputFormat, true);
  assert.equal(mapping.supportsBackground, true);
  assert.equal(mapping.supportsSequentialImageGeneration, false);
});

test("Ark mappings declare which Seedream models support sequential generation", () => {
  const provider = readCatalogs().providers.providers.find((item) => item.id === "volcengine-ark");
  const mappings = new Map(provider.modelMappings.map((mapping) => [mapping.modelId, mapping]));
  assert.equal(mappings.get("doubao-seedream-4-5-251128").supportsSequentialImageGeneration, true);
  assert.equal(mappings.get("doubao-seedream-5-0-260128").supportsSequentialImageGeneration, true);
  assert.equal(mappings.get("doubao-seedream-5-0-pro-260628").supportsSequentialImageGeneration, false);
});

test("per-token pricing has no per-image estimate", () => {
  const index = Catalog.createCatalogIndex(readCatalogs());
  const row = Catalog.getPriceRows(index, ["gpt-image-2"])
    .find((item) => item.providerId === "12api" && item.groupId === "default");
  assert.equal(row.billingType, "per_token");
  assert.equal(row.estimatedPerRequest, null);
});

test("latest 12API image models have the supplied default prices and adapters", () => {
  const raw = readCatalogs();
  const index = Catalog.createCatalogIndex(raw);
  const mappings = new Map(raw.providers.providers
    .find((provider) => provider.id === "12api")
    .modelMappings.map((mapping) => [mapping.modelId, mapping]));

  for (const modelId of ["gpt-image-2.6-flare", "gpt-image-2.6-sunburst", "gpt-image-2.5-flare", "gpt-image-2.5-sunburst", "gpt-image-2"]) {
    const price = index.pricesByProviderModel.get(`12api:${modelId}`).groupsById.get("default");
    assert.equal(price.billingType, "per_token");
    assert.equal(price.inputPerMillion, 3);
    assert.equal(price.outputPerMillion, 18);
  }

  for (const modelId of ["gemini-nano-banana-2.1", "gemini-3.1-flash-lite-image"]) {
    const price = index.pricesByProviderModel.get(`12api:${modelId}`).groupsById.get("default");
    assert.equal(price.billingType, "per_request");
    assert.equal(price.basePrice, modelId === "gemini-nano-banana-2.1" ? 0.13 : 0.03);
  }

  assert.equal(mappings.get("gpt-image-2.6-flare").adapter, "openai-images");
  assert.equal(mappings.get("gemini-nano-banana-2.1").adapter, "gemini-native");
});

test("catalog validation names the file and broken reference", () => {
  const errors = Catalog.validateCatalogs({
    providers: {
      schemaVersion: 1,
      providers: [{
        id: "12api",
        endpoints: [{ id: "cdn", origin: "https://cdn.12ai.org" }],
        defaultEndpointId: "cdn",
        defaultPriceGroupId: "default",
        modelMappings: [{ modelId: "missing", requestModel: "missing", adapter: "openai-images" }]
      }]
    },
    models: { schemaVersion: 1, models: [] },
    pricing: { schemaVersion: 1, currency: "CNY", updatedAt: "2026-09-22", sources: [] }
  });
  assert.ok(errors.some((message) => message.includes("providers.json") && message.includes("missing")));
});

test("loads all three catalogs over HTTP and reports the filename on failure", async () => {
  const raw = readCatalogs();
  const fetchImpl = async (url) => {
    const name = path.basename(url, ".json");
    return { ok: true, json: async () => raw[name] };
  };
  const index = await Catalog.loadCatalogs(fetchImpl, "/data");
  assert.equal(index.providersById.size, 2);

  await assert.rejects(
    Catalog.loadCatalogs(async () => ({ ok: false, status: 404 }), "/data"),
    /providers\.json 加载失败：HTTP 404/
  );
});

test("converts catalog options to the existing multi-model config shape", () => {
  const configs = Catalog.createModelConfigMap(Catalog.createCatalogIndex(readCatalogs()));
  assert.deepEqual(configs["gpt-image-2.5-flare"].qualities, ["auto", "low", "medium", "high", "xhigh", "max"]);
  assert.deepEqual(configs["gpt-image-2.6-flare"].formats, ["png", "jpeg", "webp", "svg", "gif"]);
  assert.deepEqual(configs["gpt-image-2.6-flare"].formatPriceGroups, { svg: ["default"], gif: ["default"] });
  assert.deepEqual(configs["gpt-image-2.6-flare"].editUnsupportedFormats, ["svg"]);
  assert.deepEqual(configs["gpt-image-2.6-flare"].complexities, ["low", "medium", "high"]);
  assert.equal(configs["gpt-image-2.6-flare"].supportsMarkup, true);
  assert.equal(configs["gpt-image-2.6-flare"].supportsMask, true);
  assert.equal(configs["gpt-image-2.6-flare"].supportsCustomSize, true);
  assert.equal(configs["gpt-image-2"].supportsCustomSize, true);
  assert.deepEqual(configs["gpt-image-2.6-flare"].frameCounts, ["2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13", "14", "15", "16"]);
  assert.equal(configs["gpt-image-2.5-flare"].supportsMarkup, true);
  assert.equal(configs["gpt-image-2.5-flare"].supportsMask, true);
  assert.deepEqual(configs["gpt-image-2.5-flare"].complexities, []);
  assert.equal(configs["doubao-seedream-5-0-pro-260628"].supportsEdit, true);
  assert.deepEqual(configs["doubao-seedream-5-0-pro-260628"].sizes, ["auto", "2K", "4K"]);
  assert.deepEqual(configs["doubao-seedream-5-0-pro-260628"].counts, ["1"]);
});
