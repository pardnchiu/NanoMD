# はじめに

このページでは NanoMD をインストールし、ブラウザと Node.js で最初の Markdown を HTML にレンダリングします。

## 前提条件

| 項目 | 要件 |
|---|---|
| ブラウザ | ES2022、RegExp の後読みと `\p{L}`：Chrome、Edge、Firefox、Safari 16.4+ |
| Node.js | 22 以上（ESM または `require()` 用） |
| ネットワーク | Mermaid、KaTeX、Chart.js、highlight.js を有効にする場合は `cdn.jsdelivr.net` へのアクセスが必要です。[依存関係と Refresh](/ja/runtime-dependencies) を参照してください |

## インストール

### CDN

```html
<script src="https://cdn.jsdelivr.net/npm/@pardnchiu/nanomd@2.0.16/dist/parser.js"></script>
```

このスクリプトはグローバルの `MDParser` を公開し、同じディレクトリの `parser.css` を `<head>` に挿入します。

### npm

```bash
npm i @pardnchiu/nanomd
```

```javascript
import { MDParser } from "@pardnchiu/nanomd";
```

Node.js 22 では `require("@pardnchiu/nanomd")` も使えます。バンドラーによってスタイルが自動で読み込まれない場合は、`import "@pardnchiu/nanomd/parser.css";` を追加してください。

## 最初のレンダリング

`Parse()` は AST を返し、`html()` がそれを HTML に変換します。出力を `class="nanomd"` のコンテナに入れるとスタイルが適用されます。

```demo
<div id="preview" class="nanomd"></div>
<script>
  const md = "# Hello\n\nThis is **NanoMD**.\n\n- [x] Parse\n- [ ] Render";
  document.getElementById("preview").innerHTML = MDParser.Parse(md).html();
</script>
```

## Node.js で HTML を出力する

`Parse()` と `html()` は DOM を必要としないため、SSR やビルドパイプラインで使えます。

```javascript
import { MDParser } from "@pardnchiu/nanomd";

const html = MDParser.Parse("## Title\n\n- [x] Done").html();
console.log(html);
```

## 図、数式、ハイライトを有効にする

`Init()` は有効にした依存ライブラリを読み込み、`Refresh()` はすでにドキュメント内にあるコンテナの中をレンダリングします。依存ライブラリが読み込まれるまで、それらのブロックは通常のコードブロックとして表示されます。

```demo
<div id="out" class="nanomd"></div>
<script>
  const md = "~~~math\nE = mc^2\n~~~\n\n~~~mermaid\nflowchart LR\n  A[Markdown] --> B[AST] --> C[HTML]\n~~~";
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(md).html();
  MDParser.Init({ enable: { mermaid: true, latex: true } })
    .then(() => MDParser.Refresh(out))
    .then(() => console.log("rendered:", out.querySelectorAll("[data-rendered]").length))
    .catch((err) => console.error(err.message));
</script>
```

## 次のステップ

| 目的 | ページ |
|---|---|
| 対応する構文を学ぶ | [ブロック](/ja/syntax-blocks)、[インライン書式](/ja/syntax-inline) |
| AST を自分でレンダリングする | [AST ノード](/ja/ast) |
| v1 からアップグレードする | [v1 の廃止](/ja/v1-deprecated) |
