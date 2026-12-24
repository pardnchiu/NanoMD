# アーキテクチャ

NanoMD はパースとレンダリングを独立したレイヤーに分けています。パースはデータを生成するだけで、HTML 出力と依存ライブラリによるレンダリングは任意の後続ステップです。

隣接する領域をカバーする JavaScript の Markdown ライブラリは他にもあります。marked は速度を重視したパーサー兼コンパイラ、markdown-it は構文プラグインを備えた CommonMark 完全対応のライブラリ、markdown-exit は markdown-it を TypeScript で書き直したもの、showdown は Markdown と HTML を双方向に変換するもの、remark は unified コレクティブに属するプラグインベースのプロセッサ、micromark は CommonMark に準拠した小型のパーサーです。いずれもプラグインや拡張でコアの Markdown を超えた機能を加えます。NanoMD は異なる形をとります。1 回の `Parse()` 呼び出しで AST が返り、`json()` で JSON に、`html()` でエスケープとサニタイズ済みの HTML にシリアライズできます。Mermaid の図、KaTeX の数式、Chart.js のチャートは組み込みの構文で、そのライブラリは `Init()` で有効にしたときだけ CDN から読み込まれます。

## システム概要

```mermaid
graph LR
    Input[Markdown text] --> Block[Block parsing ParseLines]
    Block --> Inline[Inline parsing ParseInline]
    Inline --> Post[Footnote and link-ref post-processing]
    Post --> AST[AST]
    AST --> JSON["AST.json() (build your own native renderer)"]
    AST --> HTML["AST.html()"]
    HTML --> DOM[.nanomd container]
    DOM --> Refresh["Refresh() dependency rendering"]
    Init["Init() loads dependencies"] --> Refresh
```

## レイヤー

| レイヤー | ソース | 役割 | DOM が必要 |
|---|---|---|---|
| ブロックパース | `src/parser/index.ts`、`blockquote.ts`、`codeBlock.ts`、`heading.ts`、`list.ts`、`tableBlock.ts`、`footnote.ts` | 各行を分類して `BlockNode` を生成します | いいえ |
| インラインパース | `src/parser/inline.ts`、`link.ts` | コードスパン、数式、リンク、スタイルなどのインラインノード | いいえ |
| 後処理 | `footnote.ts`、`link.ts` | 脚注の番号付けと参照リンクの解決 | いいえ |
| HTML 出力 | `src/parser/html.ts` | `AST.html()`、エスケープと生 HTML のサニタイズ | いいえ |
| ランタイム | `src/parser/refresh.ts`、`index.ts` の `Init()` | 依存ライブラリの読み込み、チャート・数式・図のレンダリング、コピーボタンとファイルリンクのバインド | はい |
| スタイル | `src/sass/parser.scss` | `.nanomd` コンテナのスタイル。`parser.css` にコンパイルされます | — |

## 設計原則

| 原則 | 説明 |
|---|---|
| データとレンダリングの分離 | `Parse()` はノードツリーだけを返し、`json()` はそれを素のデータとしてコピーするため、Web 以外のレンダラーでも使えます |
| 1 行につき 1 回のパス | 各行は 1 回だけ分類されるため、処理時間はドキュメントのサイズに比例して増えます |
| 出力時にエスケープ | AST は元のテキストを保持し、`html()` がテキストと属性をエスケープします |
| 依存ライブラリを自動で読み込まない | Mermaid、KaTeX、Chart.js、highlight.js は `Init()` で有効にしたときだけ読み込まれます |
| コードへのフォールバック | 依存ライブラリがない場合や構文が不正な場合、ブロックは通常のコードとして表示され続けます |

モジュールの全体図は [doc/architecture.md](https://github.com/pardnchiu/NanoMD/blob/main/doc/architecture.md)、パースの順序は [パースパイプライン](/ja/parsing-pipeline) を参照してください。

```demo
<script>
  const ast = MDParser.Parse("# Title\n\nText with **bold**.");
  console.log(ast.map((node) => node.type).join(" -> "));
  console.log(ast.html());
</script>
```
