const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const playwrightPath = process.env.IMAGE_LAB_PLAYWRIGHT_MODULE;

test("large history images and navigation remain inside the viewport even with long parameters", {
  skip: !playwrightPath
}, async () => {
  const { chromium } = require(playwrightPath);
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.route("https://**/*", route => route.abort());
    await page.goto(pathToFileURL(path.join(__dirname, "..", "index.html")).href);
    await page.waitForFunction(() => document.querySelectorAll("#model-options input").length > 0);
    await page.waitForFunction(() => document.querySelector("#history-list").textContent.includes("还没有历史图片"));
    for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }, { width: 844, height: 390 }]) {
      await page.setViewportSize(viewport);
      for (const [container, route] of [["history-list", "home"], ["full-history-list", "history"]]) {
        await page.evaluate(async ({ container, route }) => {
          window.location.hash = route;
          await new Promise(resolve => setTimeout(resolve, 30));
          const makeImage = (width, height, color) => {
            const canvas = document.createElement("canvas");
            canvas.width = width;
            canvas.height = height;
            const context = canvas.getContext("2d");
            context.fillStyle = color;
            context.fillRect(0, 0, width, height);
            return canvas.toDataURL("image/png");
          };
          const records = [
            { id: "portrait", src: makeImage(2048, 3072, "#ef3045"), prompt: "Portrait image with long parameters. ".repeat(250), model: "portrait-model", createdAt: Date.now() },
            { id: "landscape", src: makeImage(3840, 2160, "#26b5dc"), prompt: "Landscape image", model: "landscape-model", createdAt: Date.now() }
          ];
          renderHistoryInto(document.getElementById(container), records);
        }, { container, route });
        await page.locator(`#${container} .history-card img`).first().click();
        await page.waitForFunction(() => document.querySelector("#lightbox-image").naturalWidth === 2048);
        const layout = await page.evaluate(() => {
          const selectors = ["#lightbox-image", "#lightbox-previous", "#lightbox-next", "#lightbox-counter", "#lightbox-close"];
          return selectors.map(selector => {
            const element = document.querySelector(selector);
            const rect = element.getBoundingClientRect();
            const x = rect.left + rect.width / 2;
            const y = rect.top + rect.height / 2;
            const hit = document.elementFromPoint(x, y);
            return { selector, left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom,
              width: rect.width, height: rect.height, visible: getComputedStyle(element).display !== "none",
              hit: hit === element || element.contains(hit) };
          });
        });
        if (layout.some(rect => rect.bottom > viewport.height)) console.log(await page.evaluate(() => [".lightbox-dialog", ".lightbox-media", "#lightbox-image"].map(selector => {
          const element = document.querySelector(selector);
          const style = getComputedStyle(element);
          return { selector, rect: element.getBoundingClientRect().toJSON(), height: style.height, maxHeight: style.maxHeight, minHeight: style.minHeight,
            rows: style.gridTemplateRows, align: style.alignItems, boxSizing: style.boxSizing };
        })));
        for (const rect of layout) {
          assert.equal(rect.visible, true, `${container} ${JSON.stringify(viewport)} ${rect.selector} must be shown`);
          assert.ok(rect.width > 0 && rect.height > 0, `${rect.selector} must have visible dimensions`);
          assert.ok(rect.left >= 0 && rect.right <= viewport.width && rect.top >= 0 && rect.bottom <= viewport.height,
            `${container} ${JSON.stringify(viewport)} ${rect.selector} outside viewport: ${JSON.stringify(rect)}`);
          if (rect.selector !== "#lightbox-counter") assert.equal(rect.hit, true, `${rect.selector} must not be clipped or covered`);
        }
        await page.locator("#lightbox-next").click();
        await page.waitForFunction(() => document.querySelector("#lightbox-image").naturalWidth === 3840);
        assert.equal(await page.locator("#lightbox-counter").textContent(), "2 / 2");
        assert.match(await page.locator("#lightbox-parameters").textContent(), /landscape-model/);
        const paintedPixel = await page.locator("#lightbox-image").screenshot();
        assert.ok(paintedPixel.length > 100, "actual image screenshot must not be empty");
        await page.screenshot({ path: `/private/tmp/image-lab-lightbox-${container}-${viewport.width}.png` });
        await page.locator("#lightbox-close").click();
      }
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});
