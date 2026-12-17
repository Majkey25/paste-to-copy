import { filename, fromPaste, readClipboard } from "./clipboard.mjs";

const button = document.querySelector("#paste");
const label = document.querySelector("#label");
const manual = document.querySelector("#manual");
const status = document.querySelector("#status");
const czech = navigator.language.startsWith("cs");
const prompt = czech ? "Vlož sem" : "Paste here";
const shortcut = /Mac/.test(navigator.platform) ? "⌘ + V" : "Ctrl + V";
const touch = matchMedia("(pointer: coarse)").matches;
const instructions = touch ? (czech ? "Podrž a vlož" : "Hold to paste") : shortcut;

if (czech) {
  document.documentElement.lang = "cs";
  document.querySelector("#hint").textContent = "Vložením ze schránky stáhneš soubor.";
}
label.textContent = prompt;

let resetTimer;
let request = 0;

function reset() {
  clearTimeout(resetTimer);
  delete button.dataset.state;
  label.textContent = prompt;
  status.textContent = "";
  manual.hidden = true;
}

function offerPaste() {
  reset();
  button.dataset.state = "hint";
  label.textContent = instructions;
  manual.hidden = false;
  manual.focus({ preventScroll: true });
}

function download(blob) {
  const link = document.createElement("a");
  link.download = filename(blob);
  // Treat even active formats such as HTML as bytes, never as a page.
  link.href = URL.createObjectURL(blob.slice(0, blob.size, "application/octet-stream"));
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30_000);
}

function save(blobs) {
  reset();
  if (blobs.length === 0) {
    button.dataset.state = "hint";
    label.textContent = czech ? "Není co vložit" : "Nothing to paste";
    status.textContent = label.textContent;
    resetTimer = setTimeout(reset, 2200);
    return;
  }
  for (const blob of blobs) download(blob);
  button.dataset.state = "download";
  status.textContent = czech ? "Stahování zahájeno" : "Download requested";
  resetTimer = setTimeout(reset, 1350);
}

document.addEventListener("paste", event => {
  event.preventDefault();
  ++request;
  save(fromPaste(event.clipboardData));
});

button.addEventListener("click", async () => {
  const current = ++request;
  let blobs;
  try {
    blobs = await readClipboard(navigator.clipboard);
  } catch {
    // Permission denied or the Clipboard API is unavailable.
    blobs = [];
  }
  if (current !== request) return;
  // An OS file may still be available through a native paste.
  if (!blobs.length) return offerPaste();
  save(blobs);
});

// Keep the system Paste menu available when programmatic reads are blocked.
manual.addEventListener("beforeinput", event => event.preventDefault());
manual.addEventListener("input", () => { manual.value = ""; });
manual.addEventListener("blur", reset);
manual.addEventListener("keydown", event => {
  if (event.key === "Escape") button.focus();
});
