const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ExcelJS = require("../vendor/exceljs.min.js");

const {
  buildComparisonExportTable,
  formatEstimatedPrice,
  getExportRecordKey
} = require("../comparison-export.js");

test("uses the persistent result id as the cross-page selection key", () => {
  assert.equal(getExportRecordKey({ resultId: "result-42", id: 7 }), "result-42");
  assert.equal(getExportRecordKey({ id: 7 }), "history-7");
});

test("formats each model estimate without combining prices", () => {
  assert.equal(formatEstimatedPrice({ estimatedPrice: 0.15 }), "¥0.150");
  assert.equal(formatEstimatedPrice({ estimatedPrice: 0.3 }), "¥0.300");
  assert.equal(formatEstimatedPrice({ billingType: "per_token" }), "按 token 计费");
  assert.equal(formatEstimatedPrice(null), "");
});

test("exports each selected model result as a separate row without merging batches or prompts", () => {
  const table = buildComparisonExportTable([
    {
      resultId: "gpt-1",
      comparisonId: "batch-a",
      prompt: "一只猫",
      user_prompt: "一只猫的输入",
      model: "gpt-image-2",
      batchIndex: 0,
      exportReferenceImages: [{ name: "猫咪.png", dataUrl: "data:image/png;base64,ref-cat" }],
      src: "data:image/png;base64,gpt1",
      createdAt: 1
    },
    {
      resultId: "gemini-1",
      comparisonId: "batch-a",
      prompt: "一只猫",
      user_prompt: "一只猫的输入",
      model: "gemini-3-pro-image-preview",
      batchIndex: 0,
      exportReferenceImages: [{ name: "猫咪.png", dataUrl: "data:image/png;base64,ref-cat" }],
      src: "data:image/png;base64,gemini1",
      createdAt: 2
    },
    {
      resultId: "gpt-2",
      comparisonId: "batch-a",
      prompt: "一只猫",
      model: "gpt-image-2",
      batchIndex: 1,
      src: "data:image/png;base64,gpt2",
      createdAt: 3
    },
    {
      resultId: "gemini-2",
      comparisonId: "batch-a",
      prompt: "一只猫",
      model: "gemini-3-pro-image-preview",
      batchIndex: 1,
      src: "data:image/png;base64,gemini2",
      createdAt: 3.5
    },
    {
      resultId: "other-1",
      comparisonId: "batch-b",
      prompt: "一片海",
      model: "gpt-image-2",
      batchIndex: 0,
      src: "data:image/png;base64,other1",
      createdAt: 4
    }
  ]);

  assert.equal(table.rows.length, 5);
  assert.equal(table.rows[0].prompt, "一只猫");
  assert.deepEqual(table.rows[0].referenceImages, [{ name: "猫咪.png", dataUrl: "data:image/png;base64,ref-cat" }]);
  assert.deepEqual(table.rows[1].referenceImages, [{ name: "猫咪.png", dataUrl: "data:image/png;base64,ref-cat" }]);
  assert.deepEqual(
    table.rows.map((row) => ({
      prompt: row.prompt,
      index: row.index,
      model: row.model,
      result: row.record.resultId
    })),
    [
      { prompt: "一只猫", index: 1, model: "gpt-image-2", result: "gpt-1" },
      { prompt: "一只猫", index: 1, model: "gemini-3-pro-image-preview", result: "gemini-1" },
      { prompt: "一只猫", index: 2, model: "gpt-image-2", result: "gpt-2" },
      { prompt: "一只猫", index: 2, model: "gemini-3-pro-image-preview", result: "gemini-2" },
      { prompt: "一片海", index: 1, model: "gpt-image-2", result: "other-1" }
    ]
  );
});

test("keeps legacy records with the same prompt on separate rows and retains their own references", () => {
  const table = buildComparisonExportTable([
    { id: 1, prompt: "旧记录", model: "dall-e-3", generation_parameters: { reference_images: ["first.png"] } },
    { id: 2, prompt: "旧记录", model: "gemini-2.5-flash-image", generation_parameters: { reference_images: ["second.png"] } },
    { id: 3, prompt: "旧记录", model: "dall-e-3" }
  ]);

  assert.equal(table.rows.length, 3);
  assert.deepEqual(table.rows.map((row) => row.record.id), [1, 2, 3]);
  assert.deepEqual(table.rows.map((row) => row.referenceImages), [
    [{ name: "first.png" }], [{ name: "second.png" }], []
  ]);
});

test("exports names for reference images from older history that has no stored source files", () => {
  const table = buildComparisonExportTable([{
    id: 3,
    prompt: "旧 prompt",
    model: "dall-e-3",
    generation_parameters: { reference_images: ["old-a.png", "old-b.jpg"] }
  }]);

  assert.deepEqual(table.rows[0].referenceImages, [
    { name: "old-a.png" },
    { name: "old-b.jpg" }
  ]);
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  assert.match(html, /原图未保存/);
  assert.doesNotMatch(html, /row\.referenceImages\.filter\(\(image\) => !image\.dataUrl\)\.map\(\(image\) => image\.name\)/);
});

test("comparison rows retain provider metadata but strip credential secrets", () => {
  const table = buildComparisonExportTable([{
    resultId: "r1",
    comparisonId: "c1",
    prompt: "poster",
    model: "gpt-image-2.5-flare",
    providerName: "12API",
    endpointName: "CDN 线路",
    priceGroupId: "default",
    billingType: "per_request",
    estimatedPrice: 0.225,
    credentialLabel: "默认 Key",
    secret: "must-not-export",
    batchIndex: 0
  }]);
  const record = table.rows[0].record;
  assert.equal(record.providerName, "12API");
  assert.equal(record.estimatedPrice, 0.225);
  assert.equal(record.credentialLabel, "默认 Key");
  assert.equal("secret" in record, false);
});

test("keeps each model's provider and price on its own export row", () => {
  const table = buildComparisonExportTable([
    {
      resultId: "r1",
      comparisonId: "c1",
      prompt: "poster",
      model: "gpt-image-2.5-flare",
      providerName: "12API",
      priceGroupId: "default",
      billingType: "per_request",
      estimatedPrice: 0.15,
      batchIndex: 0
    },
    {
      resultId: "r2",
      comparisonId: "c1",
      prompt: "poster",
      model: "doubao-seedream-5-0-pro-260628",
      providerName: "火山方舟 Ark",
      priceGroupId: "default",
      billingType: "per_image",
      estimatedPrice: 0.3,
      batchIndex: 0
    }
  ]);

  assert.equal(table.rows[0].platforms, "12API");
  assert.equal(table.rows[1].platforms, "火山方舟 Ark");
  assert.equal(table.rows[0].priceGroups, "default");
  assert.equal(formatEstimatedPrice(table.rows[0].record), "¥0.150");
  assert.equal(formatEstimatedPrice(table.rows[1].record), "¥0.300");
});

test("the Excel download keeps separate result rows, original references, and transparent PNG output bytes", async () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  const exporter = html.slice(
    html.indexOf("    async function exportSelectedImagesToExcel()"),
    html.indexOf("    function setExportButtonsBusy(")
  );
  const dataUrl = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNgYAAAAAMAASsJTYQAAAAASUVORK5CYII=";
  const secondReference = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";
  const referenceHelper = html.match(/    async function prepareExcelReferenceImages\([\s\S]*?(?=    function blobToDataUrl\()/)?.[0] || "";
  const imageDataHelper = html.slice(html.indexOf("    async function getExcelImageData("), html.indexOf("    async function prepareExcelReferenceImages("));
  const records = [
    { resultId: "a-1", model: "model-a", estimatedPrice: 0.15, batchIndex: 0 },
    { resultId: "b-1", model: "model-b", estimatedPrice: 0.3, batchIndex: 0 },
    { resultId: "a-2", model: "model-a", estimatedPrice: 0.15, batchIndex: 1 }
  ].map((record) => ({ ...record, comparisonId: "same-batch", prompt: "same prompt", src: dataUrl, providerName: "platform", priceGroupId: "default" }));
  let download;
  const releasedUrls = [];
  const downloadNotice = { hidden: true };
  const downloadLink = { click() {} };
  const downloadSummary = {};
  const messages = [];
  const scope = {
    exportSelection: new Map(records.map((record) => [record.resultId, record])),
    ExcelJS,
    globalThis: { ExcelJS },
    ComparisonExport: require("../comparison-export.js"),
    Blob,
    URL: { createObjectURL: (blob) => { download = blob; return "blob:download"; }, revokeObjectURL: (url) => releasedUrls.push(url) },
    excelDownloadUrl: "",
    excelDownloadNotice: downloadNotice,
    excelDownloadLink: downloadLink,
    excelDownloadSummary: downloadSummary,
    document: { createElement: () => ({ click() {}, remove() {} }), body: { appendChild() {} } },
    window: { setTimeout: (callback) => callback() },
    setExportButtonsBusy() {},
    showMessage: (message) => messages.push(message),
    getErrorText: (error) => error.message,
    getReferenceImagesForComparisons: async () => new Map([
      ["same-batch", [{ name: "reference.png", dataUrl }, { name: "second.png", dataUrl: secondReference }]]
    ]),
    MultiModel: require("../multi-model.js"),
    getExcelImageSize: async () => ({ width: 12, height: 12 }),
    convertImageToPng: async () => { throw new Error("Existing PNG images must not be rasterized again"); }
  };
  await new Function(...Object.keys(scope), `${imageDataHelper}\n${referenceHelper}\n${exporter}\nreturn exportSelectedImagesToExcel();`)(...Object.values(scope));

  assert.ok(download, messages.join("\n"));
  assert.equal(downloadNotice.hidden, false, "the prepared file remains available if auto-download is blocked");
  assert.equal(downloadLink.href, "blob:download");
  assert.match(downloadLink.download, /\.xlsx$/);
  assert.deepEqual(releasedUrls, [], "do not revoke a file before the user can manually download it");
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(await download.arrayBuffer());
  const sheet = workbook.getWorksheet("模型对比");
  assert.equal(sheet.rowCount, 4);
  assert.equal(sheet.columnCount, 7);
  assert.deepEqual(sheet.getRow(1).values.slice(1), ["Prompt", "参考图", "平台", "价格分组", "模型", "估计价格", "生成结果"]);
  assert.deepEqual([2, 3, 4].map((row) => [
    sheet.getCell(row, 1).value, sheet.getCell(row, 5).value, sheet.getCell(row, 6).value
  ]), [
    ["same prompt", "model-a", "¥0.150"],
    ["same prompt", "model-b", "¥0.300"],
    ["same prompt", "model-a", "¥0.150"]
  ]);
  assert.deepEqual(sheet.getImages().map((image) => [image.range.tl.nativeCol, image.range.tl.nativeRow]), [
    [1, 1], [1, 1], [6, 1], [1, 2], [1, 2], [6, 2], [1, 3], [1, 3], [6, 3]
  ]);
  for (const row of [1, 2, 3]) {
    const references = sheet.getImages().filter((image) => image.range.tl.nativeCol === 1 && image.range.tl.nativeRow === row);
    assert.deepEqual(references.map((image) => Buffer.from(workbook.getImage(image.imageId).buffer)), [
      Buffer.from(dataUrl.split(",")[1], "base64"), Buffer.from(secondReference.split(",")[1], "base64")
    ]);
    const output = sheet.getImages().find((image) => image.range.tl.nativeCol === 6 && image.range.tl.nativeRow === row);
    const embedded = workbook.getImage(output.imageId);
    assert.equal(embedded.extension, "png");
    assert.deepEqual(Buffer.from(embedded.buffer), Buffer.from(dataUrl.split(",")[1], "base64"));
  }
});

test("lays out twenty separate reference images without changing their contents or overflowing the row", async () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  const helper = html.match(/    async function prepareExcelReferenceImages\([\s\S]*?(?=    function blobToDataUrl\()/)?.[0] || "";
  const references = Array.from({ length: 20 }, (_, index) => ({ dataUrl: `original-${index}` }));
  const prepare = new Function("getExcelImageData", `${helper}\nreturn prepareExcelReferenceImages;`)(
    async (source) => ({ dataUrl: source, extension: "jpeg", size: { width: 184, height: 142 } })
  );
  const layout = await prepare(references);
  assert.deepEqual(layout.images.map((image) => image.dataUrl), references.map((image) => image.dataUrl));
  assert.ok(layout.height <= 500);
  for (const image of layout.images) {
    assert.equal(image.extension, "jpeg");
    assert.ok(image.x + image.size.width <= 272);
    assert.ok(image.y + image.size.height <= layout.height + 0.001);
    assert.ok(image.size.width > 0 && image.size.height > 0);
  }
  assert.deepEqual(await prepare([{ name: "missing.png" }]), { images: [], height: 0 });
});

test("a blocked automatic download keeps the file available and only replaces the previous URL on the next export", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  const source = html.slice(html.indexOf("    function publishExcelDownload("), html.indexOf("    function setExportButtonsBusy("));
  const link = { click() { throw new Error("Automatic downloads blocked"); } };
  const notice = { hidden: true };
  const revoked = [];
  let nextUrl = 0;
  const publish = new Function("URL", "excelDownloadLink", "excelDownloadNotice", "excelDownloadSummary", `let excelDownloadUrl = ""; ${source}; return publishExcelDownload;`)(
    { createObjectURL: () => `blob:file-${++nextUrl}`, revokeObjectURL: (url) => revoked.push(url) }, link, notice, {}
  );
  assert.doesNotThrow(() => publish(new Blob(["test"]), 10));
  assert.equal(notice.hidden, false);
  assert.equal(link.href, "blob:file-1");
  assert.deepEqual(revoked, []);
  publish(new Blob(["second export"]), 2);
  assert.equal(link.href, "blob:file-2");
  assert.deepEqual(revoked, ["blob:file-1"]);
});

test("the history serializer persists route labels without a credential secret", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  const serializer = html.match(/async function saveHistoryRecords[\s\S]*?async function getHistoryRecords/)?.[0] || "";

  assert.match(serializer, /providerId:/);
  assert.match(serializer, /providerName:/);
  assert.match(serializer, /credentialLabel:/);
  assert.match(serializer, /estimatedPrice:/);
  assert.doesNotMatch(serializer, /secret:/);
});

test("the page preserves selection data in history and wires the Excel exporter", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");

  assert.match(html, /<script src="comparison-export\.js"><\/script>/);
  assert.match(html, /<script src="vendor\/exceljs\.min\.js"><\/script>/);
  assert.match(html, /resultId:/);
  assert.match(html, /comparisonId:/);
  assert.match(html, /exportSelectedImagesToExcel/);
  assert.match(html, /createExportSelectionToggle/);
  assert.match(html, /id="export-selection-history"/);
  assert.match(html, /id="export-selection-home"/);
  assert.match(html, /id="clear-export-selection-home"/);
  assert.match(html, /HISTORY_REFERENCE_STORE_NAME/);
  assert.match(html, /exportReferenceImages/);
});
