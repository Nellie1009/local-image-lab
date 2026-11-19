(function initComparisonExport(root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ComparisonExport = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function createComparisonExportApi() {
  function getExportRecordKey(record) {
    if (record?.resultId) return String(record.resultId);
    if (record?.id != null) return `history-${record.id}`;
    return "";
  }

  function getSafeIndex(value) {
    const index = Number(value);
    return Number.isInteger(index) && index >= 0 ? index : 0;
  }

  function sanitizeRecord(record) {
    const {
      secret: _secret,
      apiKey: _apiKey,
      credentialSecret: _credentialSecret,
      routingAttempts: _routingAttempts,
      ...safe
    } = record;
    return safe;
  }

  function formatEstimatedPrice(record) {
    if (!record) return "";
    if (Number.isFinite(record.estimatedPrice)) {
      return `¥${Number(record.estimatedPrice).toFixed(3)}`;
    }
    if (record.billingType === "per_token") return "按 token 计费";
    return "";
  }

  function buildComparisonExportTable(records) {
    const rows = (Array.isArray(records) ? records : [])
      .filter((record) => record?.model)
      .map((record) => ({
        prompt: String(record.prompt || ""),
        referenceImages: Array.isArray(record.exportReferenceImages) && record.exportReferenceImages.length
          ? record.exportReferenceImages.map((image) => ({
            name: String(image?.name || "参考图"),
            ...(image?.dataUrl ? { dataUrl: String(image.dataUrl) } : {})
          }))
          : (Array.isArray(record.generation_parameters?.reference_images)
            ? record.generation_parameters.reference_images.map((name) => ({ name: String(name) }))
            : []),
        index: getSafeIndex(record.batchIndex) + 1,
        model: record.model,
        record: sanitizeRecord(record),
        platforms: String(record.providerName || record.provider || record.providerId || ""),
        priceGroups: String(record.priceGroupId || "")
      }));
    return { rows };
  }

  return {
    buildComparisonExportTable,
    formatEstimatedPrice,
    getExportRecordKey
  };
});
