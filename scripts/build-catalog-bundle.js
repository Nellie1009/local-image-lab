const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..");
const catalog = Object.fromEntries(["providers", "models", "pricing"].map((name) => [
  name, JSON.parse(fs.readFileSync(path.join(root, "data", `${name}.json`), "utf8"))
]));
const errors = require("../provider-catalog.js").validateCatalogs(catalog);
if (errors.length) throw new Error(errors.join("\n"));
const source = `// Generated from data/*.json by scripts/build-catalog-bundle.js. Do not edit.\n(function(root) {\n  const catalog = ${JSON.stringify(catalog, null, 2)};\n  if (typeof module === "object" && module.exports) module.exports = catalog;\n  else root.ImageLabCatalogData = catalog;\n})(globalThis);\n`;
fs.writeFileSync(path.join(root, "catalog-data.js"), source);
console.log("Updated catalog-data.js from the three public JSON catalogs.");
