const test = require("node:test");
const assert = require("node:assert/strict");
const { getCorsHeaders, validateTarget } = require("../local-proxy.js");

test("local proxy only forwards HTTPS OpenAI image endpoints on known 12API hosts", () => {
  assert.equal(
    validateTarget("https://cdn.12ai.org/v1/images/edits").href,
    "https://cdn.12ai.org/v1/images/edits"
  );
  assert.equal(
    validateTarget("https://api.12ai.org/v1/images/generations").href,
    "https://api.12ai.org/v1/images/generations"
  );
  assert.throws(() => validateTarget("http://cdn.12ai.org/v1/images/edits"), /HTTPS/);
  assert.throws(() => validateTarget("https://example.com/v1/images/edits"), /不允许/);
  assert.throws(() => validateTarget("https://cdn.12ai.org/v1/chat/completions"), /不允许/);
  assert.throws(() => validateTarget("https://cdn.12ai.org/v1/images/edits?key=secret"), /不允许/);
});

test("local proxy explicitly allows file-page Authorization preflight", () => {
  const headers = getCorsHeaders("null", true);
  assert.equal(headers["Access-Control-Allow-Origin"], "null");
  assert.match(headers["Access-Control-Allow-Headers"], /Authorization/i);
  assert.equal(headers["Access-Control-Allow-Private-Network"], "true");
  assert.equal(getCorsHeaders("https://attacker.example"), null);
});

test("closing the browser connection stops the upstream even after the upload has completed", (t) => {
  const http = require("node:http");
  const https = require("node:https");
  const { PassThrough } = require("node:stream");
  const { EventEmitter } = require("node:events");
  const upstream = new PassThrough();
  t.after(() => upstream.destroy());
  let timeoutMs;
  t.mock.method(globalThis, "setTimeout", (_callback, duration) => { timeoutMs = duration; return {}; });
  t.mock.method(http, "createServer", (handler) => handler);
  t.mock.method(https, "request", () => upstream);
  const handler = require("../local-proxy.js").createServer();
  const request = new PassThrough();
  Object.assign(request, {
    method: "POST", url: "/__proxy", complete: true,
    headers: { origin: "null", "x-local-proxy-target": "https://cdn.12ai.org/v1/images/generations" }
  });
  const response = new EventEmitter();
  Object.assign(response, { setHeader() {}, end() {}, writableEnded: false });
  handler(request, response);
  assert.equal(timeoutMs, 600000, "proxy must not cut off a ten-minute client request after 175 seconds");
  request.end("test-only");
  response.emit("close");
  assert.equal(upstream.destroyed, true);
});

test("a local upstream timeout is explicit HTTP 408 instead of a retryable 502", async (t) => {
  const http = require("node:http");
  const https = require("node:https");
  const { PassThrough } = require("node:stream");
  const { EventEmitter, once } = require("node:events");
  const upstream = new PassThrough();
  t.after(() => upstream.destroy());
  let triggerTimeout;
  t.mock.method(globalThis, "setTimeout", callback => { triggerTimeout = callback; return {}; });
  t.mock.method(http, "createServer", handler => handler);
  t.mock.method(https, "request", () => upstream);
  const request = new PassThrough();
  Object.assign(request, { method: "POST", url: "/__proxy", headers: {
    origin: "null", "x-local-proxy-target": "https://cdn.12ai.org/v1/images/generations"
  } });
  const response = new EventEmitter();
  Object.assign(response, { setHeader() {}, end(body) { this.body = body; this.emit("finish"); } });
  const finished = once(response, "finish");
  require("../local-proxy.js").createServer()(request, response);
  triggerTimeout();
  await finished;
  assert.equal(response.statusCode, 408);
  assert.match(JSON.parse(response.body).error.message, /600 秒.*未自动重发/);
});
