# HTML 出力

`AST.html()` は `Parse()` の結果を HTML 文字列に変換します。このページでは、出力の構造とクラス、JSON AST との役割分担を説明します。

## 使い方

```javascript
const html = MDParser.Parse(markdown).html();
container.innerHTML = html;
```

`html()` は DOM を必要としないため、Node.js や Workers でも HTML を生成できます。HTML をドキュメントに入れた後、`Refresh()` を呼ぶとチャートや数式がレンダリングされます。[依存関係と Refresh](/ja/runtime-dependencies) を参照してください。

## 出力の構造

| ノード | HTML |
|---|---|
| 段落 | `<span class="md-line">` |
| 見出し | `<span class="md-h1">` から `<span class="md-h6">`。`parseHeading` が `true` の場合は `<h1 class="md-h1">` から `<h6 class="md-h6">` |
| 空行 | `<br>`。`parser.css` で非表示になります |
| 生 HTML 内の改行 | `<br class="md-br">`（v2.0.11 以降） |
| 太字 | `<span class="md-bold">`。その他のインラインスタイルは `<em>`、`<del>`、`<mark>`、`<sub>`、`<sup>`、`<u>`、`<ins>`、`<kbd>`、`<small>` を使います |
| 引用 / アラート | `<blockquote class="md-quote">`。アラートには `md-alert md-alert-{tag}` と `md-alert-title` が加わります |
| リスト | `<ul class="md-list">` / `<ol class="md-list">`。番号付きリストが 1 から始まらない場合は `start="N"` が付きます。タスク項目は `<li class="md-task">` です |
| 表 | `<div class="md-table-wrap"><table class="md-table">`。表は内容に合わせた幅になり、広い場合はラッパー内でスクロールします |
| コードブロック | `<pre class="prettyprint" name="{lang}">`。1 行につき 1 つの `<li>` と、`<button type="button" class="copy" aria-label="Copy code">` が付きます |
| mermaid / math / chartjs | フォールバック用のコードブロックを含む `md-mermaid` / `md-latex` / `md-chart` ラッパー |
| リンク | `<a class="md-link" target="_blank" rel="noopener">`。`mailto:` / `tel:` のリンクには `target` と `rel` が付きません。画像と動画は `md-img`、YouTube/Vimeo には `md-embed` が加わります。ファイルパスと `#tag` は、それぞれのエンドポイントを設定した場合にのみ `md-file-link` / `md-hashtag` になります |
| 脚注 | `md-footnote-ref` と `md-footnotes` |

スタイルの全体は [テーマ](/ja/theming) を参照してください。

## HTML と JSON AST

| 目的 | 使うもの |
|---|---|
| Web ページや SSR で表示する | `html()` |
| iOS や Flutter などのネイティブレンダラーに渡す | `ast.json()`。レンダラーは自分で作ります |
| 出力前に内容を調べたり書き換えたりする | `AST` 配列を操作してから `html()` を呼びます |

```demo
<div id="out" class="nanomd"></div>
<script>
  const ast = MDParser.Parse("# Title\n\n> [!NOTE]\n> Edited before output.");
  ast[0].children.push({ type: "text", value: " (edited)" });
  document.getElementById("out").innerHTML = ast.html();
  console.log(ast.html());
</script>
```
