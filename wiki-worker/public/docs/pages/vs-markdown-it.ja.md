# Markdown から HTML へ：NanoMD と markdown-it の比較

このページでは、同じ Markdown を NanoMD と [markdown-it](https://github.com/markdown-it/markdown-it) 15.0.3 で並べて描画し、4 KB から 40 MB までの描画速度を比較します。

## 違い

markdown-it はデフォルト設定の `markdownit()` で比較します。CommonMark と GFM のテーブル以外の構文には `markdown-it-footnote` などのプラグインが必要です。

| 項目 | NanoMD `Parse().html()` | markdown-it `md.render()` |
|---|---|---|
| 出力構造 | `<span class="md-h1">` や `<span class="md-line">` などクラス付きの要素で、`.nanomd` 内で `parser.css` によってスタイルが適用されます。[HTML 出力](/ja/html-output)を参照してください | `<h1>`、`<p>` などスタイルのない標準タグ |
| `==mark==`、`H~2~O`、`x^2^` | `<mark>`、`<sub>`、`<sup>` | テキストのまま |
| `~~deleted~~` | `<del>` | `<s>` |
| `> [!NOTE]` アラート | タイトル付きの `md-alert` blockquote | `[!NOTE]` のテキストを含む通常の blockquote |
| タスクリスト `- [x]` | 無効化されたチェックボックス | `[x]` のテキストを含むリスト項目 |
| 脚注 `[^1]` | 参照リンクと脚注セクション | `[^1]: テキスト` がリンク参照定義として扱われ、`[^1]` は `テキスト` へのリンクになります |
| インライン数式 `$x^2$` | KaTeX 用の `md-math-inline` span | テキストのまま |
| 裸の URL | `target="_blank"` 付きのリンク | テキストのまま。`linkify: true` が必要です |
| 生の HTML | 残したうえで、イベント属性と危険なタグを除去 | テキストとしてエスケープ。`html: true` ではそのまま出力 |
| `javascript:` リンク | リンクに変換しない | リンクに変換しない |
| JSON AST | `Parse()` が `html()` の前にツリーを返します。[AST ノード](/ja/ast)を参照してください | `md.parse()` のフラットな token 配列 |

## 生の HTML と XSS

どちらもデフォルトでは `javascript:` をリンクにしません。違いは生の HTML です。markdown-it はデフォルトですべてエスケープし、`html: true` を渡すとイベント属性も含めて書かれたとおりに出力するため、ユーザー入力には[外部のサニタイザーを推奨しています](https://github.com/markdown-it/markdown-it/blob/master/docs/safety.md)。NanoMD は生の HTML を残し、スクリプトを実行できる部分だけを除去します。

| 入力 | NanoMD | markdown-it デフォルト | markdown-it `html: true` |
|---|---|---|---|
| `[click](javascript:console.log('clicked'))` | プレーンテキスト | プレーンテキスト | プレーンテキスト |
| `<img src="..." onload="...">` | 画像は残り、`onload` は除去 | エスケープされたテキストとして表示され、画像は出ない | 画像は残り、読み込み時に `onload` が実行される |

エスケープとサニタイズの全ルールは[セキュリティ](/ja/security)を参照してください。

## 速度

リポジトリの `bench/sample.md`（見出し、インライン書式、ネストしたリスト、コードブロック、テーブル、引用、画像、参照リンクを含む）を各サイズまで繰り返し、Apple Silicon Mac の Node.js 26 で HTML に描画しました。ライブラリとサイズの組み合わせごとに別プロセスで実行し、合計 1 秒以上になる最大 50 回の中央値を表示します。そのため 40 MB は 1 回だけの計測です。

| サイズ | NanoMD `Parse().html()` | markdown-it `md.render()` | markdown-it / NanoMD | NanoMD スループット | markdown-it スループット |
|---|---|---|---|---|---|
| 4 KB | 0.17 ms | 0.32 ms | 1.83× | 22.4 MB/s | 12.2 MB/s |
| 40 KB | 1.56 ms | 2.49 ms | 1.60× | 25.1 MB/s | 15.7 MB/s |
| 400 KB | 17.0 ms | 29.1 ms | 1.71× | 23.0 MB/s | 13.4 MB/s |
| 4 MB | 176 ms | 314 ms | 1.78× | 22.7 MB/s | 12.8 MB/s |
| 40 MB | 1.90 s | 3.36 s | 1.77× | 21.1 MB/s | 11.9 MB/s |

計測中のメモリ増加量は、4 MB で NanoMD が 499 MB、markdown-it が 818 MB、40 MB でそれぞれ 1,246 MB と 2,471 MB でした。2 つの出力は構造が異なるため、数値はまったく同じ処理ではなく、それぞれの描画全体を比較したものです。NanoMD は AST の構築と HTML のサニタイズも行い、出力は class 属性のぶん約 52% 大きくなります。リポジトリで `npm run bench` を実行すると同じ計測を再現できます。

## 例

### 同じ Markdown を 2 つのレンダラーで

左が NanoMD、右がデフォルト設定の markdown-it です。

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

### ブラウザでの速度

ボタンを押すと、サンプルを約 10 KB、100 KB、1 MB まで繰り返したものに対して両方のライブラリを計測します。各ケースは 1 秒間実行され、結果の表は NanoMD で描画されます。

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
