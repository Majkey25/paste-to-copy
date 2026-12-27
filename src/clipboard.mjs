const extensions = new Map([
  ["image/jpeg", "jpg"], ["image/png", "png"], ["image/gif", "gif"],
  ["image/webp", "webp"], ["image/avif", "avif"], ["image/svg+xml", "svg"],
  ["image/bmp", "bmp"], ["image/tiff", "tiff"], ["image/heic", "heic"],
  ["video/webm", "webm"], ["video/mp4", "mp4"], ["video/quicktime", "mov"],
  ["audio/mpeg", "mp3"], ["audio/mp4", "m4a"], ["audio/ogg", "ogg"],
  ["audio/wav", "wav"], ["audio/webm", "webm"], ["audio/flac", "flac"],
  ["application/pdf", "pdf"], ["application/zip", "zip"],
  ["application/json", "json"], ["text/csv", "csv"],
]);

function mime(type) {
  return type.replace(/^web /, "").split(";")[0].trim().toLowerCase();
}

export function filename(blob, date = new Date()) {
  if (blob.name) {
    return blob.name.replace(/[\x00-\x1f<>:"/\\|?*\u202a-\u202e\u2066-\u2069]/g, "_");
  }
  const type = mime(blob.type);
  const ext = extensions.get(type) ?? (type.startsWith("text/") ? "txt" : "bin");
  return `paste-${date.toISOString().replaceAll(":", "-")}.${ext}`;
}

function textBlob(text) {
  return new Blob([text], { type: "text/plain;charset=utf-8" });
}

// DataTransfer is only readable while the native paste event is being handled.
export function fromPaste(data) {
  if (data.files.length) return [...data.files];
  for (const type of ["text/plain", "text/uri-list", ...data.types]) {
    const value = data.getData(type);
    if (value) return [textBlob(value)];
  }
  return [];
}

// Multiple clipboard formats often describe the same item. Save it just once.
function priority(type) {
  const format = mime(type);
  if (extensions.has(format)) return 0;
  if (format === "text/plain") return 1;
  if (format === "text/html") return 3;
  return 2;
}

export async function readOnClick(browser) {
  // Android can block the permission dialog when another app draws a bubble.
  // Use native paste unless the browser already allows clipboard reads.
  if (browser.userAgentData?.platform === "Android" || /\bAndroid\b/i.test(browser.userAgent)) {
    const permission = await browser.permissions?.query({ name: "clipboard-read" });
    if (permission?.state !== "granted") return [];
  }
  return readClipboard(browser.clipboard);
}

export async function readClipboard(clipboard) {
  if (!clipboard) return [];
  if (!clipboard.read) {
    const text = await clipboard.readText();
    return text ? [textBlob(text)] : [];
  }

  const blobs = [];
  for (const item of await clipboard.read()) {
    const types = [...item.types].sort((a, b) => priority(a) - priority(b));
    for (const type of types) {
      try {
        const blob = await item.getType(type);
        if (!blob.size && !blob.name) continue;
        blobs.push(blob);
        break;
      } catch {
        // Some browsers advertise a format that they cannot decode.
      }
    }
  }
  return blobs;
}
