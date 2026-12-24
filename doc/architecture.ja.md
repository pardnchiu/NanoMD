# NanoMD - アーキテクチャ

最終更新：2026-12-24

> [README](./README.ja.md) に戻る

## 概要

```mermaid
graph TB
    Input[Markdown テキスト] --> Parse["Parse()"]
    Parse --> Reset[脚注とリンク定義をリセット]
    Reset --> Lines[ParseLines ブロック解析]
    Lines --> Inline[ParseInline インライン解析]
    Lines --> Post[AppendFootnotes / RestoreLinkRefs]
    Post --> AST[AST 配列]
    AST --> JSON["ネイティブレンダラー向け JSON（各自で実装）"]
    AST --> HTML["AST.html() HTML 文字列"]
    HTML --> DOM[.nanomd コンテナに書き込み]
    DOM --> Refresh["Refresh() 依存関係の描画"]
    Init["Init() 依存関係を読み込む"] --> Refresh
    Load[モジュール読み込み] --> CSS[parser.css を挿入]
```

## モジュール：ブロック解析（ParseLines）

各行を優先順位に従って分類します。入れ子の内容（引用、リスト項目、脚注）は `ParseLines` を再帰的に呼び出します。

```mermaid
graph TB
    subgraph ParseLines
        Line[現在の行] --> Blank{空行?}
        Blank -->|はい| Break[break ノード、連続する空行はまとめる]
        Blank -->|いいえ| Code[ParseCodeBlock]
        Code --> HTML[生の HTML 行、インラインタグのみの行を除く]
        HTML --> Table[ParseTableBlock]
        Table --> HR[水平線]
        HR --> Quote[ParseBlockquote アラート含む]
        Quote --> Foot[ParseFootnoteBlock トップレベルのみ]
        Foot --> LinkDef[ParseLinkDefBlock]
        LinkDef --> List[ParseListBlock]
        List --> Heading[ParseHeading ATX / Setext]
        Heading --> Text[通常の行、隣接する行は段落にまとめる]
    end
    Quote -.再帰.-> ParseLines
    List -.再帰.-> ParseLines
    Foot -.再帰.-> ParseLines
    Text --> ParseInline[ParseInline]
```

## モジュール：インライン解析（ParseInline）

まず行全体で、スタイルを適用してはならない内容（コードスパンを含む）をプレースホルダーでマスクしてからスタイルを照合するため、スタイルはコードをまたいで適用できます。

```mermaid
graph TB
    subgraph ParseInline
        Seg[行全体] --> Mask[ParseLink マスク]
        Mask --> M0[コードスパン、任意の長さのバッククォート]
        M0 --> Path{内容がパス?}
        Path -->|はい| File[link tag=file]
        Path -->|いいえ| CodeNode[code ノード]
        Mask --> M1[インライン数式 $...$]
        Mask --> M2[エスケープ]
        Mask --> M3["脚注参照 [^id]"]
        Mask --> M4[リンク / 画像 / 参照リンク / 自動リンク / パス / 裸の URL]
        M4 --> Tags[MaskInlineHTML 対のインライン HTML タグ、入れ子可]
        Tags --> Marks[スタイル照合 bold italic strike mark sub sup]
        Marks --> Restore[RestoreLinks がプレースホルダーを復元]
    end
```

## モジュール：後処理

ドキュメント全体の情報を必要とするノードは、解析完了後にまとめて解決されます。

```mermaid
graph LR
    subgraph PostProcessing
        Refs[footnoteRef ノード] --> Number[最初の参照順に番号付け]
        Number --> Missing{定義あり?}
        Missing -->|いいえ| BackText1["[^id] テキストとして復元"]
        Missing -->|はい| Section[末尾に footnotes ブロックを追加]
        LinkRef[linkRef ノード] --> Def{定義あり?}
        Def -->|はい| Link[link ノード]
        Def -->|いいえ| BackText2["[label][ref] テキストとして復元"]
    end
```

## モジュール：HTML 出力（AST.html）

`AST` は `Array` を継承し、`html()` はそのプロトタイプ上にあります。出力はノードの種類によって決まり、エスケープは出力時に行われます。

```mermaid
graph TB
    subgraph html
        Node[BlockNode] --> Render[render]
        Render --> Block[renderBlockquote / renderTable / renderList / renderFootnote]
        Render --> CodeBlock[renderCodeBlock]
        CodeBlock --> Wrap{lang}
        Wrap -->|mermaid| MW[md-mermaid ラッパーとフォールバックコード]
        Wrap -->|math| LW[md-latex ラッパーとフォールバックコード]
        Wrap -->|chartjs| CW[md-chart canvas、不正な設定はコードを出力]
        Wrap -->|その他| Pre[prettyprint コードブロック]
        Render --> Inline[renderInline / renderLink]
        Inline --> FileLink{fileEndpoint 設定済み?}
        FileLink -->|はい| FileA[md-file-link アンカー]
        FileLink -->|いいえ| FileText[パスのプレーンテキスト、コードスパンは code を保持]
        Inline --> TagLink{hashtagEndpoint 設定済み?}
        TagLink -->|はい| TagA[md-hashtag アンカー]
        TagLink -->|いいえ| TagText[#tag のプレーンテキスト]
        Render --> Raw[生の HTML のサニタイズ]
    end
    Escape[escapeHTML / escapeAttr] --> Inline
    Escape --> Pre
```

## モジュール：依存関係とランタイム（Init / Refresh）

`Init` は読み込みのみを行い、`Refresh` はすでに配置された DOM 上で描画します。どちらも依存関係は既存のグローバルからのみ読み取ります。

```mermaid
graph TB
    subgraph Init
        Opt[options.enable] --> Insert[insertHead URL で重複排除]
        Insert --> M[mermaid.min.js]
        Insert --> K[katex.min.js と katex.min.css]
        Insert --> P[highlight.min.js]
        Insert --> C[chart.umd.min.js]
    end
    subgraph Refresh
        Guard{コンテナがドキュメント内にある?} -->|いいえ| Skip[Invalid をログに出してスキップ]
        Guard -->|はい| Copy[bindCopy → OnCopyClick コールバック]
        File[bindFile → fileEndpoint を fetch]
        Chart[renderChart、失敗時はコードにフォールバック]
        Latex[renderLatex、ブロックはコードにフォールバック、インラインは $...$ を復元]
        Highlight[renderHighlight、hljs が認識できる名前のコードブロックを色付け]
        Mermaid[renderMermaid、parse で事前チェック後 mermaid.render で SVG 化、失敗時はコードにフォールバック]
        Done[成功したラッパーには data-rendered が付き、フォールバックコードを隠す]
    end
    Module[モジュール読み込み] --> URL[currentScript.src または import.meta.url]
    Module --> Banner[コンソールにプロジェクト情報を出力]
    URL --> CSS[同じディレクトリの parser.css]
```

## データフロー

```mermaid
sequenceDiagram
    participant App as 呼び出し側
    participant P as MDParser
    participant DOM as .nanomd コンテナ
    participant CDN as 依存関係 CDN
    App->>P: parser.js を読み込む
    P->>DOM: parser.css を挿入
    App->>P: Parse(markdown)
    P-->>App: AST
    App->>P: ast.html()
    P-->>App: HTML 文字列
    App->>DOM: innerHTML = HTML
    App->>P: Init({ enable })
    P->>CDN: 有効な依存関係を読み込む
    CDN-->>P: 読み込み完了
    App->>P: Refresh(container)
    P->>DOM: コピーボタン、チャート、数式、ハイライト、Mermaid
```

***

©️ 2024 [邱敬幃 Pardn Chiu](https://www.linkedin.com/in/pardnchiu)
