const test = require("node:test");
const assert = require("node:assert/strict");

test("launcher reuses an existing proxy instead of spawning a duplicate", async () => {
  const { ensureLocalProxyRunning } = require("../start-local-proxy.js");
  const url = await ensureLocalProxyRunning({
    probe: async (port) => port === 8767,
    start: () => assert.fail("must reuse the healthy proxy")
  });
  assert.equal(url, "http://127.0.0.1:8767");
});

test("launcher falls back from an occupied port and only succeeds after a health check", async () => {
  const { ensureLocalProxyRunning } = require("../start-local-proxy.js");
  const started = [];
  let ready = false;
  const url = await ensureLocalProxyRunning({
    attempts: 1,
    probe: async (port) => ready && port === 8767,
    start: (port) => {
      started.push(port);
      ready = port === 8767;
      return { stop() {} };
    },
    pause: async () => {}
  });
  assert.equal(url, "http://127.0.0.1:8767");
  assert.deepEqual(started, [8766, 8767]);
});

test("launcher reports failure instead of claiming a non-responsive proxy started", async () => {
  const { ensureLocalProxyRunning } = require("../start-local-proxy.js");
  let stopped = 0;
  await assert.rejects(ensureLocalProxyRunning({
    attempts: 1, probe: async () => false,
    start: () => ({ stop: () => { stopped += 1; } }), pause: async () => {}
  }), /8766.*8767/);
  assert.equal(stopped, 2);
});
