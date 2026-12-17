# Paste to Copy

[Open Paste to Copy](https://majkey25.github.io/paste-to-copy/) and paste to download a file on your device.

Press **Ctrl+V** or **⌘V** anywhere on the page, or tap the tray. If the browser blocks clipboard access, use the shortcut or press and hold the tray and choose **Paste**.

- Text and links download as UTF-8 `.txt` files. The app never opens pasted URLs.
- Screenshots download in the format the browser supplies, usually PNG.
- Files, including videos, keep their bytes and names when the browser supplies them. A copied video URL is still a link. Try the keyboard shortcut for files from your desktop.

Browser support varies by format and source app. Your browser may ask where to save a file or require permission for multiple downloads. The check mark means that the page requested a download.

## Privacy

The page handles clipboard data locally, only after a paste or a tap. It never uploads the contents, writes them to browser storage, or keeps a history. GitHub Pages serves the static assets. There are no analytics, third-party scripts, accounts, or app-imposed quotas.

## Development

Serve `docs/` on localhost with any static server, for example `python -m http.server 8000 --bind 127.0.0.1 --directory docs`. Open <http://127.0.0.1:8000/>. No build step is required.

Run `node --test` with Node.js 22 or later. GitHub Pages publishes `docs/` from `main`.

[MIT license](LICENSE)
