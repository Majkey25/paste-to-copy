# Paste to Download

[Open Paste to Download](https://majkey25.github.io/paste-to-download/), then paste to save a file on your device.

Press **Ctrl+V** or **⌘V** anywhere on the page, or tap **Paste here**. If you see **Hold to paste**, press and hold the target, then choose **Paste**. On Android, the page uses this menu unless it already has permission to read the clipboard.

- Text and links download as UTF-8 `.txt` files. The app never opens pasted URLs.
- Screenshots download in the format the browser supplies, usually PNG.
- Files, including videos, keep their bytes and names when the browser supplies them. A copied video URL is still a link. Try the keyboard shortcut for files from your desktop.

Browser support varies by format and source app. Your browser may ask where to save a file or require permission for multiple downloads. The check mark means that the page requested a download.

## Privacy

The page handles clipboard data locally, only after a paste or a tap. It never uploads the contents, writes them to browser storage, or keeps a history. GitHub Pages serves the static assets. There are no analytics, third-party scripts, accounts, or app-imposed quotas.

## Designs

Each page load picks one of 33 designs. The 15 favorites each get five chances out of 93. The other 18 each get one. The browser draws independently every time, so repeats are possible. The page keeps the same design while you paste.

The artwork reacts to a pointer, a press or a paste. It respects the system preference for reduced motion.

## Development

Use Node.js 26 and run `npm ci`, then `npm run dev`. Open the local URL with the path `/paste-to-download/`.

Run `npm test` and `npm run build` to check the clipboard behavior, verify every selection weight and build the static site. Run `npm run preview` to serve the build locally. GitHub Actions publishes `dist/` to GitHub Pages when `main` changes.

The design catalog lives in [designs.mjs](src/designs.mjs). Keep the IDs stable when editing the [selection weights](src/rotation.mjs).

The code and original artwork use the [MIT license](LICENSE). The locally served fonts have [separate licenses](public/licenses).

## Contributing

Anyone can contribute. See [Contributing](CONTRIBUTING.md) for the fork-and-PR process and how to check your change.
