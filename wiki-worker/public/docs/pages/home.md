<p align="center">
<strong>FAST MARKDOWN TO AST AND HTML IN ONE PARSER!</strong>
</p>

<p align="center">
<a href="https://www.npmjs.com/package/@pardnchiu/nanomd"><img src="https://img.shields.io/npm/v/@pardnchiu/nanomd?include_prereleases&style=for-the-badge" alt="npm"></a>
<a href="https://www.jsdelivr.com/package/npm/@pardnchiu/nanomd"><img src="https://img.shields.io/jsdelivr/npm/hm/@pardnchiu/nanomd?include_prereleases&style=for-the-badge" alt="Downloads"></a>
<a href="https://www.npmjs.com/package/@pardnchiu/nanomd"><img src="https://img.shields.io/npm/l/@pardnchiu/nanomd?include_prereleases&style=for-the-badge" alt="License"></a>
</p>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/nanomd/pdklinlfmpobpakengplkhbbneaamijd"><img src="/static/image/chrome_web_store.svg" alt="Available in the Chrome Web Store" height="48"></a>
</p>

---

> A Markdown to HTML parser for the browser and Node: one script tag or an import, with a JSON AST, on-demand Mermaid/KaTeX/Chart.js rendering, and sanitized output

## Table of Contents

- [Features](#features)
- [Benchmark](#benchmark)
- [Chrome Extension](#chrome-extension)
- [Architecture](#architecture)
- [License](#license)
- [Author](#author)

## Features

> `npm i @pardnchiu/nanomd` · [v1 Deprecation](/v1-deprecated)

- **Single-Pass Line Parser** — Each line is scanned once to build the whole tree; a 4 MB document renders in about 90 ms, over 30 times faster than v1 and more than 380 times faster at 1 MB.
- **Renderer-Agnostic AST** — `Parse()` returns a node tree and `json()` copies it out as plain data; the web and SSR use `html()` directly, and native renderers for iOS or Flutter can be built on the same output.
- **Extended Syntax Beyond GFM** — Footnotes, reference links, GitHub alerts, task lists, inline and block math, image sizing, video embeds, `#tag` links and inline HTML tags mixed with Markdown are built in.
- **On-Demand Dependencies with Fallbacks** — Only the enabled Mermaid, KaTeX, Chart.js and highlight.js load, and invalid blocks fall back to plain code blocks.
- **Safe by Default** — Text and attributes are escaped at output, and raw HTML loses dangerous tags, event attributes and `javascript:` URLs.

## Benchmark

The documentation pages of the [docs site](/) joined into one document and repeated to each size, rendered to HTML in headless Chrome 155 on macOS with v1.11.6, v2 and marked 18.1.1. Each case warms up 5 runs, then repeats for at least 1.5 seconds and shows the average; a call that takes over 3 seconds is measured once, and one that takes over 15 seconds is recorded as a timeout. See [NanoMD vs marked](/vs-marked) for side-by-side rendering and an in-browser benchmark.

| Size     | v1.11.6 `new MDParser().parse()` | v2 `Parse().html()` | marked `marked.parse()` | v1 / v2 | marked / v2 |
| -------- | -------------------------------- | ------------------- | ----------------------- | ------- | ----------- |
| 6.1 KB   | 3.23 ms                          | 0.097 ms            | 0.127 ms                | 33×     | 1.30×       |
| 42.2 KB  | 26.9 ms                          | 0.87 ms             | 1.08 ms                 | 31×     | 1.24×       |
| 405.2 KB | 1,402 ms                         | 9.15 ms             | 10.2 ms                 | 153×    | 1.11×       |
| 1.00 MB  | 8,853 ms                         | 23.1 ms             | 26.3 ms                 | 383×    | 1.14×       |
| 2.00 MB  | Timeout (over 15 s)              | 44.6 ms             | 53.9 ms                 | Timeout | 1.21×       |
| 4.00 MB  | Timeout (over 15 s)              | 88.3 ms             | 101.7 ms                | Timeout | 1.15×       |

v2 against markdown-it 15.0.3 in Node.js 26 on an Apple Silicon Mac, from 4 KB to 40 MB: `bench/sample.md` is repeated to each size, each library and size runs in its own process, and the table shows the median of up to 50 runs that add up to at least one second. Run `npm run bench` to repeat it; see [NanoMD vs markdown-it](/vs-markdown-it) for the syntax differences and side-by-side rendering.

| Size | v2 `Parse().html()` | markdown-it `md.render()` | markdown-it / v2 |
| --- | --- | --- | --- |
| 4 KB | 0.17 ms | 0.32 ms | 1.83× |
| 40 KB | 1.56 ms | 2.49 ms | 1.60× |
| 400 KB | 17.0 ms | 29.1 ms | 1.71× |
| 4 MB | 176 ms | 314 ms | 1.78× |
| 40 MB | 1.90 s | 3.36 s | 1.77× |

## Chrome Extension

> [Chrome Web Store](https://chromewebstore.google.com/detail/nanomd/pdklinlfmpobpakengplkhbbneaamijd) · [Guide](/chrome-extension) · [Privacy Policy](/chrome-extension-privacy)

Open a local `.md` or `.markdown` file in Chrome and NanoMD renders it with this parser: the source sits in an editor on the left and the preview on the right updates as you type, with Mermaid, KaTeX, Chart.js and code highlighting bundled in the extension. `Cmd/Ctrl + S` writes the edited content back to a file you choose, and `●` in the tab title marks unsaved changes.

> [!IMPORTANT]
> Chrome keeps extensions off `file://` pages by default. After installing, open `chrome://extensions`, click **Details** on NanoMD and turn on **Allow access to file URLs**; otherwise the file stays plain text.

## Architecture

```mermaid
graph LR
    Input[Markdown text] --> Block[Block parsing ParseLines]
    Block --> Inline[Inline parsing ParseInline]
    Inline --> Post[Footnote and link-ref post-processing]
    Post --> AST[AST]
    AST --> HTML["AST.html()"]
    AST --> JSON["AST.json()"]
    AST --> Native["Native rendering iOS/Flutter (build your own)"]
    HTML --> Refresh["Refresh() dependency rendering"]
    Init["Init() loads dependencies"] --> Refresh
```

## License

This project is licensed under the [MIT LICENSE](https://github.com/pardnchiu/NanoMD/blob/main/LICENSE).

## Author

Just [open an issue](https://github.com/pardnchiu/NanoMD/issues/new) to share an idea.

<a href="https://github.com/pardnchiu/NanoMD/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=pardnchiu/NanoMD&cache_bust=2026-10-20" alt="NanoMD contributors" />
</a>

---

©️ 2024 [邱敬幃 Pardn Chiu](https://www.linkedin.com/in/pardnchiu)
