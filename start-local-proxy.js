const http = require("node:http");
const path = require("node:path");
const { spawn } = require("node:child_process");

function probeProxy(port) {
  return new Promise((resolve) => {
    const request = http.get({ hostname: "127.0.0.1", port, path: "/__proxy/health", headers: { Origin: "null" } }, (response) => {
      let body = "";
      response.setEncoding("utf8");
      response.on("data", (chunk) => {
        body += chunk;
        if (body.length > 16384) request.destroy();
      });
      response.on("error", () => resolve(false));
      response.on("end", () => {
        try {
          const health = JSON.parse(body);
          resolve(response.statusCode === 200 && health.ok === true && health.service === "local-image-lab-proxy");
        } catch (_error) { resolve(false); }
      });
    });
    request.setTimeout(1000, () => request.destroy());
    request.on("error", () => resolve(false));
    request.on("close", () => resolve(false));
  });
}

function spawnProxy(port) {
  const child = spawn(process.execPath, [path.join(__dirname, "local-proxy.js")], {
    cwd: __dirname,
    detached: true,
    stdio: "ignore",
    env: { ...process.env, LOCAL_IMAGE_PROXY_PORT: String(port) }
  });
  let exited = false;
  child.on("error", () => { exited = true; });
  child.on("exit", () => { exited = true; });
  child.unref();
  return { hasExited: () => exited, stop: () => { if (!exited) child.kill(); } };
}

async function ensureLocalProxyRunning({ ports = [8766, 8767], probe = probeProxy, start = spawnProxy, pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms)), attempts = 80 } = {}) {
  for (const port of ports) {
    if (await probe(port)) return `http://127.0.0.1:${port}`;
  }
  for (const port of ports) {
    const child = start(port);
    for (let attempt = 0; attempt < attempts; attempt += 1) {
      await pause(100);
      if (await probe(port)) return `http://127.0.0.1:${port}`;
      if (child.hasExited?.()) break;
    }
    child.stop();
  }
  throw new Error(`本机代理启动失败，已检查端口 ${ports.join("、")}；请确认 Node.js 可用且这些端口未被其他程序占用。`);
}

if (require.main === module) {
  const requestedPort = process.env.LOCAL_IMAGE_PROXY_PORT;
  const ports = requestedPort ? [Number(requestedPort)] : [8766, 8767];
  if (!ports.every((port) => [8766, 8767].includes(port))) {
    process.stderr.write("LOCAL_IMAGE_PROXY_PORT 只能为 8766 或 8767。\n");
    process.exitCode = 1;
  } else {
    ensureLocalProxyRunning({ ports }).then((url) => {
      process.stdout.write(`本机图片代理已就绪：${url}\n正在后台运行，可关闭启动终端。回到生图台点击失败框的“重试”即可。\n`);
    }).catch((error) => {
      process.stderr.write(`${error.message}\n`);
      process.exitCode = 1;
    });
  }
}

module.exports = { ensureLocalProxyRunning, probeProxy };
