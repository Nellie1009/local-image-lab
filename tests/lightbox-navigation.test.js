const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");

test("history lightbox navigation updates image and parameters together without leaving its gallery", () => {
  const start = html.indexOf("    function navigateLightbox(");
  assert.ok(start >= 0, "history navigation must exist");
  const source = html.slice(start, html.indexOf("    function closeLightbox(", start));
  const items = [
    { src: "first.png", prompt: "first prompt", model: "a" },
    { src: "second.png", prompt: "second prompt", model: "b" }
  ];
  const gallery = { items, index: 0 };
  const opened = [];
  const navigate = new Function("lightboxGallery", "openLightbox", `${source}; return navigateLightbox;`)(gallery, (...args) => { opened.push(args); gallery.index = items.indexOf(args[2]); });
  navigate(-1);
  assert.equal(opened.length, 0);
  navigate(1);
  assert.equal(opened[0][0], "second.png");
  assert.equal(opened[0][2], items[1]);
  assert.equal(opened[0][3], items);
  assert.equal(opened[0][4], false, "navigation must not move focus to close");
  navigate(1);
  assert.equal(opened.length, 1);
  navigate(-1);
  assert.equal(opened[1][2], items[0]);
});

test("opening gallery endpoints updates controls and opening an upload clears gallery navigation", () => {
  const source = html.slice(html.indexOf("    function openLightbox("), html.indexOf("    function navigateLightbox("));
  const element = () => ({ classList: { toggle() {}, add() {} }, setAttribute() {}, focus() {}, append() {} });
  const previous = element();
  const next = element();
  const counter = element();
  const details = element();
  const image = element();
  const scope = {
    lightboxGallery: { items: [], index: -1 }, lightboxPrevious: previous, lightboxNext: next,
    lightboxCounter: counter, lightboxImage: image, lightboxParameters: element(),
    lightboxDetails: details, lightboxDialog: element(), lightbox: element(), lightboxClose: element(),
    document: { createElement: element },
    HistoryDetails: require("../history-details.js")
  };
  const open = new Function(...Object.keys(scope), `${source}; return openLightbox;`)(...Object.values(scope));
  const records = [{ src: "first.png", prompt: "one" }, { src: "second.png", prompt: "two" }];
  open(records[0].src, "first", records[0], records);
  assert.equal(previous.disabled, true);
  assert.equal(next.disabled, false);
  assert.equal(counter.textContent, "1 / 2");
  open(records[1].src, "second", records[1], records, false);
  assert.equal(image.src, "second.png");
  assert.equal(previous.disabled, false);
  assert.equal(next.disabled, true);
  assert.equal(counter.textContent, "2 / 2");
  open("upload.png", "upload");
  assert.equal(previous.hidden, true);
  assert.equal(next.hidden, true);
  assert.equal(counter.hidden, true);
  assert.equal(details.hidden, true);
});
