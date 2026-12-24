# AST ノード

`Parse()` が返す `AST` は `BlockNode` の配列です（`Array` を継承しています）。このページでは、すべてのノード型、そのフィールド、ノードを生成する構文を一覧にします。

## ブロックノード（BlockNode）

| `type` | フィールド | 構文 |
|---|---|---|
| `text` | `children: InlineNode[]` | 段落。隣接する行は値が `"\n"` の `text` ノードでつながれます |
| `heading` | `level`、`children` | `#` から `######`（閉じの `#` 列は除去）、Setext |
| `blockquote` | `tag?`、`children: BlockNode[]` | `>`。`tag` は `note` / `tip` / `important` / `warning` / `caution` |
| `list` | `ordered`、`start?`、`children: ListItem[]` | `-`、`*`、`1.`。番号付きリストが 1 から始まらない場合に `start` が設定されます |
| `table` | `align`、`children: TableRow[]` | GFM の表。`align` の各要素は `left` / `center` / `right` / `null` |
| `codeBlock` | `lang?`、`value` | ` ``` ` / `~~~` のフェンス。フェンスが閉じていない場合は `lang` がありません |
| `html` | `value` | HTML タグで始まる行（元のテキスト。出力時にサニタイズされます）。[インライン HTML タグ](/ja/syntax-inline)として解析される行は `text` になります |
| `hr` | — | 水平線 |
| `break` | — | 空行 |
| `footnotes` | `children: Footnote[]` | 末尾の脚注セクション |

## インラインノード（InlineNode）

| `type` | フィールド | 構文 |
|---|---|---|
| `text` | `value` | プレーンテキスト |
| `b`、`em`、`del`、`mark`、`sub`、`sup` | `children` | 太字、斜体、取り消し線、ハイライト、下付き、上付き。Markdown 構文または対応する HTML タグ |
| `u`、`ins`、`kbd`、`small` | `children` | `<u>`、`<ins>`、`<kbd>`、`<small>`。HTML タグのみで、Markdown 構文はありません |
| `code` | `value` | コードスパン。スタイルノードの `children` の中に入ることがあります |
| `math` | `value` | `$...$` |
| `link` | `href`、`tag?`、`title?`、`width?`、`height?`、`children` | リンク（`http(s)`、`mailto:`、`tel:`、相対パス）、画像、動画、裸の URL、`<https://...>` 自動リンク、ファイルパス、`#tag`。`tag` は `image` / `video` / `youtube` / `vimeo` / `file` / `hashtag`（`href` には `#` を除いたタグが入ります） |
| `footnoteRef` | `id`、`index` | `[^id]`。`index` はその番号です |
| `br` | — | 段落または表のセル内の `<br>` |

## 子ノード

| 型 | フィールド |
|---|---|
| `ListItem` | `type: "listItem"`、`checked?`（タスクリスト）、`children: BlockNode[]` |
| `TableRow` | `type: "tableRow"`、`header`、`children: TableCell[]` |
| `TableCell` | `type: "tableCell"`、`children: InlineNode[]` |
| `Footnote` | `type: "footnote"`、`id`、`index`、`children: BlockNode[]` |

`json()` はノードのディープコピーを素の `BlockNode[]` として返します。`html()` を持たず、`undefined` のフィールドは削除され、変更しても AST には影響しないため、保存したり他のプラットフォームのレンダラーに渡したりできます。型定義はパッケージの `dist/types/types.d.ts` に同梱されています。

```demo
<script>
  const ast = MDParser.Parse("## Hi\n\n- [x] done\n\nE = $mc^2$ [link](https://nanomd.pardn.io)");
  console.log(JSON.stringify(ast.json(), null, 2));
</script>
```
