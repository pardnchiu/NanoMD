# API リファレンス

`MDParser` のすべてのエクスポートです。IIFE ビルドはグローバルの `MDParser` を公開し、ESM ビルドは `MDParser` と同名の名前付きエクスポートを提供します。

## エクスポート

| 名前 | シグネチャ | 説明 |
|---|---|---|
| `Parse` | `(content: string) => AST` | Markdown を AST にパースします |
| `AST.html` | `() => string` | エスケープと生 HTML のサニタイズを行い、AST を HTML にレンダリングします |
| `AST.json` | `() => BlockNode[]` | `html()` を持たない、ノードのディープコピーを素の JSON データとして返します |
| `Init` | `(options?: InitOptions, endpoint?: DependencyEndpoint) => Promise<void[]>` | オプションを設定し、有効にした依存ライブラリを読み込みます |
| `Refresh` | `(container?: ParentNode) => Promise<void>` | すでにドキュメント内にあるコンテナで依存ライブラリをレンダリングし、コピーボタンとファイルリンクをバインドします |
| `OnCopyClick` | `(handler: (success: boolean, pre: HTMLElement) => void) => void` | 組み込みの `success` / `error` フィードバックの後に実行されるコールバックを登録します。保持されるのは最後の 1 つだけです |
| `DEFAULT_ENDPOINT` | `Required<DependencyEndpoint>` | 依存ライブラリの既定 URL |
| `PARSE_OPTIONS` | `{ indent: number; fileEndpoint: string; hashtagEndpoint: string; parseHeading: boolean }` | 現在有効なオプション |
| `ParseLines` | `(lines: string[], nested?: boolean) => BlockNode[]` | ブロックパーサー本体。脚注や参照リンクは解決しません |

## InitOptions

| フィールド | 型 | 既定値 | 説明 |
|---|---|---|---|
| `indent` | `number` | `4` | タブの列幅 |
| `enable` | `{ mermaid?, latex?, highlight?, chartjs? }` | すべて `false` | 読み込む依存ライブラリ |
| `fileEndpoint` | `string` | `""` | ファイルリンクの URL。`{filepath}` を含む必要があります。[ファイルリンク](/ja/file-links) を参照してください |
| `hashtagEndpoint` | `string` | `""` | `#tag` リンクの URL。`{tag}` を含む必要があります。[ハッシュタグリンク](/ja/hashtag-links) を参照してください |
| `parseHeading` | `boolean` | `false` | 見出しを `<span>` ではなく `<h1>` から `<h6>` でレンダリングします。真偽値の `true` でのみ有効になります |

`Init()` を呼ぶたびに、その呼び出しの内容でオプションがリセットされます。省略したフィールドは既定値に戻ります。

### 見出し要素

`parseHeading: true` では、見出しは同じ `md-h1` から `md-h6` のクラスを保ったまま本物の見出し要素としてレンダリングされ、見た目は変わりません。これを指定せずに `Init()` を呼ぶと `<span>` に戻ります。

```demo
<div id="out" class="nanomd"></div>
<script>
  const out = document.getElementById("out");
  const md = "# Title\n## Section";
  MDParser.Init({ parseHeading: true });
  out.innerHTML = MDParser.Parse(md).html();
  console.log(out.innerHTML);
  MDParser.Init();
  console.log(MDParser.Parse(md).html());
</script>
```

## DependencyEndpoint

| キー | 既定値 |
|---|---|
| `mermaidjs` | `https://cdn.jsdelivr.net/npm/mermaid@11.4.1/dist/mermaid.min.js` |
| `katexjs` | `https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js` |
| `katexcss` | `https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css` |
| `highlightjs` | `https://cdn.jsdelivr.net/npm/@highlightjs/cdn-assets@11.12.0/highlight.min.js` |
| `chartjs` | `https://cdn.jsdelivr.net/npm/chart.js@4.5.1/dist/chart.umd.min.js` |

v2.0.13 以降、`highlightjs` が `googleprettifyjs` を置き換えました。旧キーは読み込まれません。

## コピーのコールバック

```demo
<div id="out" class="nanomd"></div>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse("~~~js\nconst a = 1;\n~~~").html();
  MDParser.OnCopyClick((success, pre) => {
    console.log("copied:", success, pre.getAttribute("name"));
  });
  MDParser.Refresh(out);
  console.log(Object.keys(MDParser).join(", "));
</script>
```

ノードの型は [AST ノード](/ja/ast) を参照してください。
