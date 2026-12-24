# NanoMD - ドキュメント

最終更新：2026-12-24

> [README](./README.ja.md) に戻る

## 前提条件

- ES2022、RegExp の後読み、`\p{L}` に対応したブラウザ：Chrome、Edge、Firefox、Safari 16.4+
- Node で ESM ビルドを使う場合は Node.js 22 以上。Node と Workers で必要なのは `Parse()` と `html()` だけで、DOM は不要
- Mermaid、KaTeX、Chart.js、highlight.js を有効にする場合は `cdn.jsdelivr.net` へのネットワークアクセス（セルフホストする場合は `Init()` で URL を上書き）
- ソースからビルドする場合は Node.js 22 以上

## インストール

### CDN（IIFE）

```html
<script src="https://cdn.jsdelivr.net/npm/@pardnchiu/nanomd@2.0.15/dist/parser.js"></script>
```

スクリプトはグローバルの `MDParser` を公開し、同じディレクトリの `parser.css` を `<head>` に挿入します。

### npm（ESM）

```bash
npm i @pardnchiu/nanomd
```

```javascript
import { MDParser } from "@pardnchiu/nanomd";
```

`dist/parser.esm.js` は名前付きエクスポート（`Parse`、`Init`、`Refresh`、`OnCopyClick`...）も提供します。バンドラーは `import.meta.url` を書き換えるため、自動で読み込まれる `parser.css` が見つからない場合は自分でインポートしてください：

```javascript
import "@pardnchiu/nanomd/parser.css";
```

### ソースから

```bash
git clone https://github.com/pardnchiu/NanoMD.git
cd NanoMD
npm install
npm run build:once
```

`build:once` は型チェックを行ってから、`dist/parser.js`（圧縮済み IIFE）、`dist/parser.debug.js`（非圧縮 IIFE）、`dist/parser.esm.js`（ESM）、`dist/types/`（`.d.ts`）、`dist/parser.css` を生成します。`npm run build` は `src/parser/*.ts` と `src/sass/*.scss` を監視して再ビルドします。

## 設定

### Init オプション

`Init(options, endpoint)` は解析オプションを設定し、外部依存関係を読み込みます。返される Promise はすべての依存関係の読み込みが完了すると resolve されます。

| オプション | 型 | デフォルト | 説明 |
|---|---|---|---|
| `indent` | `number` | `4` | タブの桁幅。入れ子のリストとコードブロックの位置揃えに使われる |
| `fileEndpoint` | `string` | `""` | ファイルパスをクリックしたときにリクエストする URL。`{filepath}` はエンコードされたパスに置き換えられる（例：`http://localhost:3000/v1/file/open?path={filepath}`）。未設定または `{filepath}` を含まない場合、パスはプレーンテキストとして描画される（インラインコード内のパスは `<code>` を保持する） |
| `hashtagEndpoint` | `string` | `""` | `#tag` のリンク先。`{tag}` は `#` を除いたエンコード済みのタグに置き換えられる（例：`/tags/{tag}`）。未設定または `{tag}` を含まない場合、`#tag` はプレーンテキストとして描画される |
| `parseHeading` | `boolean` | `false` | `true` のとき見出しは `<h1 class="md-h1">` 〜 `<h6 class="md-h6">` として描画され、それ以外は `<span class="md-h1">` 〜 `<span class="md-h6">` として描画される。有効になるのは真偽値の `true` のみ |
| `enable.mermaid` | `boolean` | `false` | Mermaid を読み込み ` ```mermaid ` ブロックを描画する |
| `enable.latex` | `boolean` | `false` | KaTeX（JS と CSS）を読み込み ` ```math ` と `$...$` を描画する |
| `enable.highlight` | `boolean` | `false` | highlight.js を読み込みコードブロックをハイライトする |
| `enable.chartjs` | `boolean` | `false` | Chart.js を読み込み ` ```chartjs ` ブロックを描画する |

### 依存関係の URL

第 2 引数で任意の依存関係の URL を上書きできます。指定しなかったものは `DEFAULT_ENDPOINT` にフォールバックします：

| キー | デフォルト |
|---|---|
| `mermaidjs` | `https://cdn.jsdelivr.net/npm/mermaid@11.4.1/dist/mermaid.min.js` |
| `katexjs` | `https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js` |
| `katexcss` | `https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css` |
| `highlightjs` | `https://cdn.jsdelivr.net/npm/@highlightjs/cdn-assets@11.12.0/highlight.min.js` |
| `chartjs` | `https://cdn.jsdelivr.net/npm/chart.js@4.5.1/dist/chart.umd.min.js` |

KaTeX は CSS 内でフォントを相対パスで参照するため、セルフホストする場合は `fonts/` を `katex.min.css` の隣に置き、`katexjs` と `katexcss` は同じバージョンを指すようにしてください。

### スタイル

| 項目 | 説明 |
|---|---|
| コンテナ | スタイルは `class="nanomd"` を持つ要素の内側にのみ適用される |
| ダークモード | デフォルトでは `prefers-color-scheme` に従う。`data-mode="dark"` でダーク、`data-mode="light"` でライトを強制する |
| 親要素いっぱいに表示 | `data-fill="1"` はコンテナを絶対配置し、最も近い位置指定された祖先要素いっぱいに広げる |
| 依存関係ブロック | Mermaid / math / chartjs ブロックは `Refresh` が描画するまで通常のコードブロックのみを表示する。成功するとラッパーに `data-rendered` が付き、代わりに図・数式・チャートを表示する |
| テーブル | テーブルは内容に合わせた幅になり、セルは `40rem` に達すると折り返す。コンテナより広いテーブルは `md-table-wrap` 内で横スクロールする |
| フォントサイズ | 見出しは `1.75rem` 〜 `0.875rem`、リスト・引用・アラートは `1rem`、テーブルと脚注セクションは `0.875rem`、インラインコードは `0.875rem`（テーブル内は `0.75rem`）、コードブロックは `0.75rem`。段落は `.nanomd` のフォントサイズを継承し、`del`、`b`、`strong`、`i`、`em`、`mark` は親を継承、`sub` と `sup` は `smaller` を使う。`kbd` と `small` は `0.8em` |
| リスト | 入れ子のリストマーカーは深さによって変わる：`ul` は disc、circle、square、`+`、`-`、`>`、`ol` は decimal、upper-alpha、lower-alpha、upper-roman、lower-roman、`>`。タスク項目にはマーカーを表示しない |
| テーマ変数 | `.nanomd` 上で `--text`、`--accent`、`--code-bg`、`--mark`、`--alert-note` などの CSS 変数を上書きする |

## 使い方

### 基本：Markdown を描画する

```html
<div id="preview" class="nanomd"></div>

<script src="https://cdn.jsdelivr.net/npm/@pardnchiu/nanomd@2.0.15/dist/parser.js"></script>
<script>
  const preview = document.getElementById("preview");
  preview.innerHTML = MDParser.Parse("# Hello\n\nThis is **NanoMD**.").html();
</script>
```

### 基本：Node.js で HTML を出力する（SSR）

```javascript
import { MDParser } from "@pardnchiu/nanomd";

const html = MDParser.Parse("## Title\n\n- [x] Done\n- [ ] Todo").html();
console.log(html);
```

Node には DOM がないため、`Init()` は `indent`、`fileEndpoint`、`hashtagEndpoint`、`parseHeading` を設定するだけで何も読み込まず、`Refresh()` はすぐに返ります。

### 応用：Mermaid、KaTeX、Chart.js、ハイライトを有効にする

```javascript
import { MDParser } from "@pardnchiu/nanomd";

const preview = document.getElementById("preview");

function render(markdown) {
  preview.innerHTML = MDParser.Parse(markdown).html();
  return MDParser.Refresh(preview);
}

render(source);
MDParser.Init({ enable: { mermaid: true, latex: true, highlight: true, chartjs: true } })
  .then(() => render(source))
  .catch((err) => console.error(err.message));
```

依存関係の読み込みに失敗すると、Promise は `[Unavailable] <url>: failed to load` で reject されます。読み込まれていない依存関係のブロックは通常のコードブロックのみを表示します。

### 応用：デバウンス付きのライブプレビュー

```javascript
const input = document.querySelector("textarea");
let timer;

input.addEventListener("input", () => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    preview.innerHTML = MDParser.Parse(input.value).html();
    MDParser.Refresh(preview).catch((err) => console.error(err.message));
  }, 300);
});
```

### 応用：AST を別のレンダラーに渡す

```javascript
const ast = MDParser.Parse(source);
const nodes = ast.json();
await fetch("/render", { method: "POST", body: JSON.stringify(nodes) });
```

`json()` はプレーンな `BlockNode[]` としてディープコピーを返します。`html()` は持たず、`undefined` のフィールドは削除され、変更しても `ast` には影響しません。

### 応用：ハッシュタグをリンクにする

```javascript
MDParser.Init({ hashtagEndpoint: "/tags/{tag}" });
preview.innerHTML = MDParser.Parse("Release notes #nanomd #中文").html();
```

`#tag` と全角の `＃tag` は `<a class="md-link md-hashtag" href="/tags/nanomd">#nanomd</a>` になります。タグにはあらゆる文字体系の文字、数字、結合記号、`_` を使えます。文字、数字、`_`、`&`、`#`、`/` の直後の `#`（`a#b`、`&#123;`、URL フラグメントなど）はタグにならず、コード、数式、リンクテキスト内の `#` や `\#` でエスケープされたものもタグになりません。

### 応用：コピーボタンのフィードバック

クリック後、`Refresh()` は `pre` に `success` または `error` を 1 秒間付与します。すると `parser.css` がボタンのラベルを `copy` から `copied` に変え、コードの背景を切り替えます。独自の処理を追加で実行したい場合にのみ `OnCopyClick` を登録してください：

```javascript
MDParser.OnCopyClick((success, pre) => {
  if (!success) showToast("Copy failed");
});
```

## Chrome 拡張機能

[NanoMD 拡張機能](https://chromewebstore.google.com/detail/nanomd/pdklinlfmpobpakengplkhbbneaamijd)は、このパーサーを使ってローカルの Markdown ファイルを Chrome で描画します。コードは不要です。

1. Chrome ウェブストアからインストールします。
2. `chrome://extensions` を開き、NanoMD の **詳細** をクリックして **ファイルの URL へのアクセスを許可する** をオンにします。これをオンにするまで Chrome は拡張機能を `file://` ページで動作させず、ファイルはプレーンテキストのままです。
3. `.md` または `.markdown` ファイルを Chrome にドラッグするか、その `file://` パスを開きます。

| 操作 | 動作 |
|---|---|
| 編集 | 左のエディタにソースが表示され、右のプレビューは入力停止から 200 ms 後に再描画される |
| 描画 | Mermaid、KaTeX、Chart.js、code-prettify は CDN ではなく拡張機能パッケージから読み込まれる |
| `Cmd/Ctrl + S` | 初回の保存では書き込み先を尋ね、同じタブでの以降の保存はそのファイルを上書きする。タブのタイトルの `●` は未保存の変更があることを示す |

拡張機能は独自のリクエストを送信せず、データも保存しません。[プライバシーポリシー](https://nanomd.pardn.io/chrome-extension-privacy)を参照してください。

## API リファレンス

### エクスポート

| 名前 | シグネチャ | 説明 |
|---|---|---|
| `MDParser` | 名前空間 | 以下のすべてのエクスポート。IIFE のグローバル名 |
| `Parse` | `(content: string) => AST` | Markdown を AST に解析する |
| `AST.html` | `() => string` | AST をエスケープと生 HTML のサニタイズを行いながら HTML 文字列に描画する |
| `AST.json` | `() => BlockNode[]` | ノードのディープコピーを `AST` プロトタイプなしのプレーンな JSON データとして返す |
| `Init` | `(options?: InitOptions, endpoint?: DependencyEndpoint) => Promise<void[]>` | `indent`、`fileEndpoint`、`hashtagEndpoint`、`parseHeading` を設定し、有効な依存関係を読み込む |
| `Refresh` | `(container?: ParentNode) => Promise<void>` | コピーボタンとファイルリンクのクリックをバインドし、コンテナ内の Chart.js、KaTeX、highlight.js、Mermaid を描画する。引数なしでは `document` 全体を処理する。まだドキュメントに追加されていないコンテナは `[Invalid]` ログを出してスキップする |
| `OnCopyClick` | `(handler: (success: boolean, pre: HTMLElement) => void) => void` | 組み込みの `success` / `error` フィードバックの後に実行されるコールバックを登録する。最後に登録したものだけが保持される |
| `DEFAULT_ENDPOINT` | `Required<DependencyEndpoint>` | デフォルトの依存関係 URL |
| `PARSE_OPTIONS` | `{ indent: number; fileEndpoint: string; hashtagEndpoint: string; parseHeading: boolean }` | 現在の解析設定 |
| `ParseLines` | `(lines: string[], nested?: boolean) => BlockNode[]` | ブロックパーサー本体。脚注と参照リンクは解決しない |

### ブロックノード（BlockNode）

| `type` | フィールド | 構文 |
|---|---|---|
| `text` | `children: InlineNode[]` | 段落。隣接する行は値が `"\n"` の `text` ノードで連結される |
| `heading` | `level`, `children` | `#` 〜 `######`（任意の閉じ `#` 列は除去され、`C#` のようなテキスト内の `#` は残る）、Setext（`===` / `---`） |
| `blockquote` | `tag?`, `children: BlockNode[]` | `>`。`tag` は `note` / `tip` / `important` / `warning` / `caution` |
| `list` | `ordered`, `start?`, `children: ListItem[]` | `-`、`*`、`1.`。`start` は 1 以外から始まる番号付きリストの最初の番号を保持し、`<ol start="N">` として描画される。`ListItem.checked` はタスク項目を示す |
| `table` | `align`, `children: TableRow[]` | `:---` / `:---:` / `---:` の配置指定付き GFM テーブル |
| `codeBlock` | `lang?`, `value` | ` ``` ` / `~~~`（3 つ以上、入れ子可）。`mermaid` / `math` / `chartjs` は追加の描画が行われる |
| `html` | `value` | HTML タグで始まる行（インライン HTML タグだけの行を除く） |
| `hr` | — | `***`、`---`、`___` |
| `break` | — | 空行。連続する空行は 1 つにまとめられる |
| `footnotes` | `children: Footnote[]` | 末尾の脚注セクション。最初の参照順に番号付けされる |

### インラインノード（InlineNode）

| `type` | フィールド | 構文 |
|---|---|---|
| `text` | `value` | プレーンテキスト |
| `b`, `em`, `del`, `mark`, `sub`, `sup` | `children` | `**` / `__`、`*` / `_`、`~~`、`==`、`~x~`、`^x^`。`***` は `em` を包む `b`。`<b>` / `<strong>`、`<i>` / `<em>`、`<s>` / `<del>`、`<mark>`、`<sub>`、`<sup>` でも書ける |
| `u`, `ins`, `kbd`, `small` | `children` | `<u>`、`<ins>`、`<kbd>`、`<small>`。HTML タグのみ |
| `code` | `value` | 開きと閉じの数が一致する任意の長さのバッククォート列。スタイルの内側にも置ける（例：`` **bold `code`** ``） |
| `math` | `value` | `$...$` |
| `link` | `href`, `tag?`, `title?`, `width?`, `height?`, `children` | インラインリンクと参照リンク（`http(s)`、`mailto:`、`tel:`、相対パス。`javascript:` などその他のスキームはテキストのまま）、裸の URL、`<https://...>` 自動リンク（山括弧は描画されない）、ファイルパス、`![]()` の画像と動画、`#tag`。`tag` は `image` / `video` / `youtube` / `vimeo` / `file` / `hashtag`（`href` には `#` を除いたタグが入る） |
| `footnoteRef` | `id`, `index` | `[^id]` |
| `br` | — | 段落またはテーブルセル内の `<br>`、`<br/>`、`<br />`。`<br class="md-br">` として描画される |

画像サイズは `![alt](src)` の後ろに置きます：`(300x200)`、`(50%x)`、`(x120)`、`(120)`。`.mp4` / `.mov` のソースは `<video>` として描画されます。

### 主な CSS クラス

| クラス | 要素 |
|---|---|
| `md-line` | 段落 |
| `md-h1` 〜 `md-h6` | 見出し（`<span>` に付く。`parseHeading` が `true` のときは `<h1>` 〜 `<h6>` に付く） |
| `md-bold` | 太字 |
| `md-quote`, `md-alert`, `md-alert-{tag}`, `md-alert-title` | 引用とアラート |
| `md-list`, `md-task` | リストとタスク項目 |
| `md-table-wrap`, `md-table` | テーブル |
| `md-link`, `md-file-link`, `md-hashtag`, `md-img`, `md-embed` | リンク（`mailto:` / `tel:` は同じページで、それ以外は新しいタブで開く）、ファイルリンク（`data-path`、`fileEndpoint` 設定時のみ）、ハッシュタグ（`hashtagEndpoint` 設定時のみ）、画像／動画、埋め込みプレーヤー |
| `md-mermaid`, `md-latex`, `md-math`, `md-math-inline`, `md-chart` | 依存関係描画のラッパー |
| `md-footnote-ref`, `md-footnotes` | 脚注参照と脚注セクション（アンカー `#md-fn-{index}`） |
| `prettyprint`, `copy` | コードブロックとコピーボタン |

***

©️ 2024 [邱敬幃 Pardn Chiu](https://www.linkedin.com/in/pardnchiu)
