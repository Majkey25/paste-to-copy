import test from "node:test";
import assert from "node:assert/strict";
import { filename, fromPaste, readClipboard, readOnClick } from "../src/clipboard.mjs";

function item(formats) {
  return {
    types: Object.keys(formats),
    async getType(type) {
      if (!formats[type]) throw new Error("Unreadable format");
      return formats[type];
    },
  };
}

test("native paste keeps all files, including empty files, over text alternatives", () => {
  const files = [
    new File([new Uint8Array([0, 7, 255])], "film.mp4", { type: "video/mp4" }),
    new File([], "empty"),
  ];
  const result = fromPaste({ files, getData: () => "not a filename" });
  assert.deepEqual(result, files);
  assert.equal(filename(result[0]), "film.mp4");
  assert.equal(filename(result[1]), "empty");
});

test("plain text wins over markup and keeps whitespace, links and Unicode", async () => {
  const text = "  Žluťoučký 🦋\nhttps://example.org  ";
  const data = { "text/html": "<b>Rich</b>", "text/plain": text };
  const [blob] = fromPaste({ files: [], types: Object.keys(data), getData: key => data[key] });
  assert.equal(await blob.text(), text);
  assert.match(filename(blob), /\.txt$/);
});

test("an empty clipboard produces no file", async () => {
  assert.deepEqual(fromPaste({ files: [], types: [], getData: () => "" }), []);
  assert.deepEqual(await readClipboard({ read: async () => [item({})] }), []);
  assert.deepEqual(await readClipboard({ readText: async () => "" }), []);
  assert.deepEqual(await readClipboard(undefined), []);
});

test("Android taps never request clipboard access without an existing grant", async () => {
  const clipboard = { read: assert.fail, readText: assert.fail };
  const userAgent = "Mozilla/5.0 (Linux; Android 10; K)";
  assert.deepEqual(await readOnClick({ userAgent, clipboard }), []);
  for (const state of ["prompt", "denied"]) {
    const permissions = {
      async query({ name }) {
        assert.equal(name, "clipboard-read");
        return { state };
      },
    };
    assert.deepEqual(await readOnClick({ userAgent, permissions, clipboard }), []);
    const userAgentData = { platform: "Android" };
    assert.deepEqual(await readOnClick({ userAgentData, permissions, clipboard }), []);
  }
});

test("Android with permission and desktop without a permission check keep one-click paste", async () => {
  const clipboard = { readText: async () => "sample" };
  const [android] = await readOnClick({
    userAgentData: { platform: "Android" },
    permissions: { query: async () => ({ state: "granted" }) },
    clipboard,
  });
  const [desktop] = await readOnClick({
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
    permissions: { query: assert.fail },
    clipboard,
  });
  assert.equal(await android.text(), "sample");
  assert.equal(await desktop.text(), "sample");
});

test("each item downloads once using the browser's media representation", async () => {
  const png = new Blob(["png"], { type: "image/png" });
  const video = new Blob(["video"], { type: "web video/mp4" });
  const text = new Blob(["link"], { type: "text/plain" });
  const blobs = await readClipboard({ read: async () => [
    item({ "text/plain": text, "image/png": png }),
    item({ "text/html": text, "web video/mp4": video }),
  ] });
  assert.equal(blobs.length, 2);
  assert.equal(blobs[0], png);
  assert.equal(blobs[1], video);
  assert.match(filename(blobs[0]), /\.png$/);
  assert.match(filename(blobs[1]), /\.mp4$/);
});

test("clipboard reads keep empty files but skip empty format placeholders", async () => {
  const empty = new File([], "empty.png", { type: "image/png" });
  const text = new Blob(["fallback"], { type: "text/plain" });
  const result = await readClipboard({ read: async () => [
    item({ "image/png": empty, "text/plain": text }),
    item({ "image/png": new Blob([]), "text/plain": text }),
  ] });
  assert.equal(result.length, 2);
  assert.equal(result[0], empty);
  assert.equal(result[1], text);
});

test("media parameters with whitespace preserve both priority and filename", async () => {
  const video = new Blob(["mp4"], { type: "video/mp4 ; codecs=avc1" });
  const [blob] = await readClipboard({ read: async () => [
    item({ "text/plain": new Blob(["caption"]), "video/mp4 ; codecs=avc1": video }),
  ] });
  assert.equal(blob, video);
  assert.match(filename(blob), /\.mp4$/);
});

test("a failed format can fall back to another representation", async () => {
  const text = new Blob(["plain text"], { type: "text/plain" });
  const [blob] = await readClipboard({ read: async () => [
    item({ "image/png": null, "text/plain": text }),
  ] });
  assert.equal(blob, text);
  const [legacy] = await readClipboard({ readText: async () => "plain text" });
  assert.equal(await legacy.text(), "plain text");
});

test("filenames remove path separators and direction controls", () => {
  assert.equal(filename(new File([], "a/b\\c\u202E.jpg")), "a_b_c_.jpg");
  const date = new Date("2026-01-02T03:04:05.006Z");
  assert.equal(filename(new Blob([]), date), "paste-2026-01-02T03-04-05.006Z.bin");
  assert.match(filename(new Blob(["<script>"], { type: "text/html" })), /\.txt$/);
});
