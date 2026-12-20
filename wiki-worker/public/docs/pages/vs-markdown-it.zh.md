# Markdown 輸出比較：NanoMD 與 markdown-it

本頁以 NanoMD 與 [markdown-it](https://github.com/markdown-it/markdown-it) 15.0.3 並排渲染同一份 Markdown，並比較 4 KB 到 40 MB 的渲染速度。

## 差異

markdown-it 以預設設定 `markdownit()` 比較；CommonMark 與 GFM 表格以外的語法需另裝 `markdown-it-footnote` 等外掛。

| 項目 | NanoMD `Parse().html()` | markdown-it `md.render()` |
|---|---|---|
| 輸出結構 | 帶 class 的元素，如 `<span class="md-h1">`、`<span class="md-line">`，由 `.nanomd` 內的 `parser.css` 套用樣式，見 [HTML 輸出](/zh/html-output) | 標準的 `<h1>`、`<p>` 等標籤，不附樣式 |
| `==mark==`、`H~2~O`、`x^2^` | `<mark>`、`<sub>`、`<sup>` | 保留為文字 |
| `~~deleted~~` | `<del>` | `<s>` |
| `> [!NOTE]` 提示區塊 | 帶標題的 `md-alert` 引用區塊 | 一般引用區塊，保留 `[!NOTE]` 文字 |
| 任務清單 `- [x]` | 停用的核取方塊 | 清單項目，保留 `[x]` 文字 |
| 註腳 `[^1]` | 參照連結與註腳區 | `[^1]: 文字` 被當成參考連結定義，`[^1]` 變成指向 `文字` 的連結 |
| 行內數學 `$x^2$` | 交給 KaTeX 的 `md-math-inline` span | 保留為文字 |
| 裸網址 | 帶 `target="_blank"` 的連結 | 保留為文字；需開啟 `linkify: true` |
| 原始 HTML | 保留，移除事件屬性與危險標籤 | 跳脫成文字；`html: true` 時原樣輸出 |
| `javascript:` 連結 | 不轉成連結 | 不轉成連結 |
| JSON AST | `Parse()` 先回傳樹狀結構再 `html()`，見 [AST 節點](/zh/ast) | `md.parse()` 的扁平 token 陣列 |

## 原始 HTML 與 XSS

兩者預設都不會把 `javascript:` 轉成連結，差別在原始 HTML：markdown-it 預設全部跳脫，開啟 `html: true` 後則照原文輸出，事件屬性也會保留，因此[建議搭配外部消毒函式庫](https://github.com/markdown-it/markdown-it/blob/master/docs/safety.md)處理使用者輸入。NanoMD 保留原始 HTML，只移除能執行腳本的部分。

| 輸入 | NanoMD | markdown-it 預設 | markdown-it `html: true` |
|---|---|---|---|
| `[click](javascript:console.log('clicked'))` | 純文字 | 純文字 | 純文字 |
| `<img src="..." onload="...">` | 保留圖片，移除 `onload` | 顯示為跳脫後的文字，沒有圖片 | 保留圖片，載入時執行 `onload` |

完整的跳脫與消毒規則見[安全性](/zh/security)。

## 速度

將 repository 中的 `bench/sample.md`（含標題、行內格式、巢狀清單、程式碼區塊、表格、引用、圖片與參考連結）重複放大到各尺寸，在 Apple Silicon Mac 的 Node.js 26 量測轉成 HTML 的耗時。每個函式庫與尺寸各自在獨立程序中執行，取最多 50 次、累計至少一秒的中位數，因此 40 MB 只量一次。

| 文件大小 | NanoMD `Parse().html()` | markdown-it `md.render()` | markdown-it / NanoMD | NanoMD 吞吐量 | markdown-it 吞吐量 |
|---|---|---|---|---|---|
| 4 KB | 0.17 ms | 0.32 ms | 1.83× | 22.4 MB/s | 12.2 MB/s |
| 40 KB | 1.56 ms | 2.49 ms | 1.60× | 25.1 MB/s | 15.7 MB/s |
| 400 KB | 17.0 ms | 29.1 ms | 1.71× | 23.0 MB/s | 13.4 MB/s |
| 4 MB | 176 ms | 314 ms | 1.78× | 22.7 MB/s | 12.8 MB/s |
| 40 MB | 1.90 s | 3.36 s | 1.77× | 21.1 MB/s | 11.9 MB/s |

量測期間的記憶體增量在 4 MB 時 NanoMD 為 499 MB、markdown-it 為 818 MB，40 MB 時分別為 1,246 MB 與 2,471 MB。兩者輸出結構不同，數字比較的是各自完整渲染一次，而非完全相同的工作：NanoMD 另外建立 AST 並消毒 HTML，輸出因 class 屬性約大 52%。在 repository 執行 `npm run bench` 可重現此量測。

## 範例

### 同一份 Markdown，兩種渲染

左側為 NanoMD，右側為預設設定的 markdown-it。

```demo
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:1rem">
  <section><h4>NanoMD</h4><div id="nano" class="nanomd"></div></section>
  <section><h4>markdown-it</h4><div id="mdit"></div></section>
</div>
<script type="text/markdown" id="md">
# Release Notes

**Bold**, *italic*, ~~deleted~~, ==marked==, H~2~O, x^2^ and `code`.

> [!NOTE]
> GitHub alert blockquote.

- [x] Task done
- [ ] Task pending
  - Nested item

| Left | Center | Right |
|:---|:---:|---:|
| a | b | c |

Footnote reference[^1] and https://nanomd.pardn.io bare URL.

~~~js
console.log("hello");
~~~

<img src="/static/image/dog-7128749_640.jpg" width="120" onload="console.log('onload ran')">

[click](javascript:console.log('clicked'))

[^1]: Footnote definition.
</script>
<script type="module">
  import markdownit from "https://cdn.jsdelivr.net/npm/markdown-it@15.0.3/dist/browser/markdown-it.esm.min.mjs";

  const md = document.getElementById("md").textContent;
  document.getElementById("nano").innerHTML = MDParser.Parse(md).html();
  document.getElementById("mdit").innerHTML = markdownit().render(md);
</script>
```

### 在你的瀏覽器量測

按下按鈕後，將範例重複放大到約 10 KB、100 KB、1 MB，各案例執行一秒，結果表格由 NanoMD 渲染。

```demo
<button id="run">Run benchmark</button>
<div id="result" class="nanomd"></div>
<script type="text/markdown" id="md">
## Section

Paragraph with **bold**, *italic*, `code`, a [link](https://nanomd.pardn.io) and ~~deleted~~ text.

- Item one
- Item two
  1. Nested ordered
  2. Another

| Name | Value |
|---|---:|
| alpha | 1 |
| beta | 2 |

> Quoted line with *emphasis*.

~~~js
const sum = (a, b) => a + b;
~~~
</script>
<script type="module">
  import markdownit from "https://cdn.jsdelivr.net/npm/markdown-it@15.0.3/dist/browser/markdown-it.esm.min.mjs";

  const base = document.getElementById("md").textContent;
  const button = document.getElementById("run");
  const result = document.getElementById("result");
  const md = markdownit();
  const nano = (s) => MDParser.Parse(s).html();
  const mdit = (s) => md.render(s);

  function bench(fn, input) {
    for (let i = 0; i < 10; i++) fn(input);
    let runs = 0;
    const start = performance.now();
    while (performance.now() - start < 1000) {
      fn(input);
      runs++;
    }
    return (performance.now() - start) / runs;
  }

  button.addEventListener("click", async () => {
    button.disabled = true;
    const rows = ["| Size | NanoMD | markdown-it | markdown-it / NanoMD |", "|---|---|---|---|"];
    for (const kb of [10, 100, 1000]) {
      result.innerHTML = MDParser.Parse(`Running ${kb} KB...`).html();
      await new Promise((r) => setTimeout(r, 50));
      const input = Array(Math.ceil((kb * 1024) / base.length)).fill(base).join("\n");
      const a = bench(nano, input);
      const b = bench(mdit, input);
      rows.push(`| ${(input.length / 1024).toFixed(1)} KB | ${a.toFixed(3)} ms | ${b.toFixed(3)} ms | ${(b / a).toFixed(2)}× |`);
    }
    result.innerHTML = MDParser.Parse(rows.join("\n")).html();
    console.log(navigator.userAgent);
    button.disabled = false;
  });
</script>
```
