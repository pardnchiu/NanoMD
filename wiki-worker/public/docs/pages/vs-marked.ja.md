# Markdown から HTML へ：NanoMD と marked の比較

このページでは同じ Markdown を NanoMD と [marked](https://marked.js.org) 18.1.1 で並べて描画し、パース速度を比較します。

## 違い

| 項目 | NanoMD `Parse().html()` | marked `marked.parse()` |
|---|---|---|
| 出力構造 | `<span class="md-h1">` や `<span class="md-line">` などクラス付きの要素で、`.nanomd` 内で `parser.css` によってスタイルが適用されます。[HTML 出力](/ja/html-output)を参照してください | `<h1>`、`<p>` などスタイルのない標準タグ |
| `==mark==`、`H~2~O`、`x^2^` | `<mark>`、`<sub>`、`<sup>` | テキストのまま。`~2~` は `<del>` になります |
| `> [!NOTE]` アラート | タイトル付きの `md-alert` blockquote | `[!NOTE]` のテキストを含む通常の blockquote |
| 脚注 `[^1]` | 参照リンクと脚注セクション | テキストのまま |
| 裸の URL | `target="_blank"` 付きのリンク | リンク |
| 生の HTML 内のイベント属性（`onload`） | 削除されます | 残って実行されます |
| `javascript:` リンク | リンクに変換されません | `href` として残ります |
| JSON AST | `Parse()` が `html()` の前にツリーを返します。[AST ノード](/ja/ast)を参照してください | `marked.lexer()` のトークンリスト |

## XSS 対策

Markdown はユーザーから来ることが多いため、コメントやメモがページ内でスクリプトを実行できるかどうかはレンダラー次第です。NanoMD は自身の出力をサニタイズします。marked は[出力をサニタイズせず](https://github.com/markedjs/marked#readme)、DOMPurify などのサニタイザーに HTML を通すよう求めています。

| 入力 | NanoMD | サニタイザーなしの marked |
|---|---|---|
| `[click](javascript:console.log('clicked'))` | リンクになりません。Markdown がプレーンテキストとして表示されたままなので、クリックできるものはなく、内容も失われません | `<a href="javascript:...">`。クリックするとスクリプトが実行されます |
| `<img src="..." onload="...">` | `onload` は削除され、画像は残ります | `onload` が残り、画像の読み込み時に実行されます |

リンクになるのは `http(s)`、`mailto:`、`tel:`、相対パス、`#anchor` だけです。下の例では、NanoMD 側では `[click](javascript:...)` の行がテキストとして表示され、log に `onload ran` を出力するのは marked 側だけです。エスケープとサニタイズのすべてのルールは[セキュリティ](/ja/security)を参照してください。

## 速度

このサイトのドキュメントページを 1 つのドキュメントに結合し、各サイズになるまで繰り返したものを、macOS 上の headless Chrome 155 で HTML に描画しました。各ケースは 5 回のウォームアップ後、1.5 秒以上繰り返して平均を表示します。

| サイズ | NanoMD `Parse().html()` | marked `marked.parse()` | marked / NanoMD |
|---|---|---|---|
| 6.1 KB | 0.097 ms | 0.127 ms | 1.30× |
| 42.2 KB | 0.87 ms | 1.08 ms | 1.24× |
| 405.2 KB | 9.15 ms | 10.2 ms | 1.11× |
| 1.00 MB | 23.1 ms | 26.3 ms | 1.14× |
| 2.00 MB | 44.6 ms | 53.9 ms | 1.21× |
| 4.00 MB | 88.3 ms | 101.7 ms | 1.15× |

2 つの出力は構造が異なるため、数値はまったく同じ処理ではなく同じ桁の規模を示すものです。NanoMD は AST の構築と HTML のサニタイズも行い、出力は約 16% 大きくなります。

## 例

### 同じ Markdown を 2 つのレンダラーで

左が NanoMD、右が marked です。画像の `onload` は marked 側でだけ実行され、下の log に出力されます。

```demo
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:1rem">
  <section><h4>NanoMD</h4><div id="nano" class="nanomd"></div></section>
  <section><h4>marked</h4><div id="marked"></div></section>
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
  import { marked } from "https://cdn.jsdelivr.net/npm/marked@18.1.1/lib/marked.esm.js";

  const md = document.getElementById("md").textContent;
  document.getElementById("nano").innerHTML = MDParser.Parse(md).html();
  document.getElementById("marked").innerHTML = marked.parse(md);
</script>
```

### ブラウザでの速度

ボタンを押すと、サンプルを約 10 KB、100 KB、1 MB まで繰り返したものに対して両方のパーサーを計測します。各ケースは 1 秒間実行され、結果の表は NanoMD で描画されます。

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
  import { marked } from "https://cdn.jsdelivr.net/npm/marked@18.1.1/lib/marked.esm.js";

  const base = document.getElementById("md").textContent;
  const button = document.getElementById("run");
  const result = document.getElementById("result");
  const nano = (s) => MDParser.Parse(s).html();
  const mark = (s) => marked.parse(s);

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
    const rows = ["| Size | NanoMD | marked | marked / NanoMD |", "|---|---|---|---|"];
    for (const kb of [10, 100, 1000]) {
      result.innerHTML = MDParser.Parse(`Running ${kb} KB...`).html();
      await new Promise((r) => setTimeout(r, 50));
      const input = Array(Math.ceil((kb * 1024) / base.length)).fill(base).join("\n");
      const a = bench(nano, input);
      const b = bench(mark, input);
      rows.push(`| ${(input.length / 1024).toFixed(1)} KB | ${a.toFixed(3)} ms | ${b.toFixed(3)} ms | ${(b / a).toFixed(2)}× |`);
    }
    result.innerHTML = MDParser.Parse(rows.join("\n")).html();
    console.log(navigator.userAgent);
    button.disabled = false;
  });
</script>
```
