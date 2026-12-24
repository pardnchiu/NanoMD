# テーマ

NanoMD のスタイルはすべて `.nanomd` コンテナにスコープされています。このページでは、スタイルの読み込み方法、ダークモードの属性、固定のフォントサイズ、上書きできる CSS 変数を説明します。

## 読み込み

| ケース | スタイルの取得元 |
|---|---|
| `<script src=".../parser.js">` | 同じディレクトリの `parser.css` が自動で `<head>` に挿入されます |
| ESM | `import.meta.url` を使って同じディレクトリから `parser.css` を読み込みます |
| バンドラーがファイルを移動する場合 | 自分で `import "@pardnchiu/nanomd/parser.css"` します |
| `<script src=".../parser.js" data-nanomd-css="off">` | 何も挿入されません。ページがすでに `parser.css` をインライン化またはリンクしている場合に使います |

### 自動スタイルシートを読み込まない

`data-nanomd-css="off"` を付けた 2 つ目の `parser.js` はスタイルシートを追加せず、付けていない同じものは追加します。

```demo
<script>
  const count = () => document.querySelectorAll('link[rel="stylesheet"][href$="parser.css"]').length;
  const load = (off) => new Promise((resolve) => {
    const s = document.createElement("script");
    s.src = document.querySelector('script[src$="parser.js"]').src;
    if (off) s.dataset.nanomdCss = "off";
    s.onload = resolve;
    document.head.appendChild(s);
  });
  console.log("loaded once:", count());
  load(true)
    .then(() => console.log("with data-nanomd-css=off:", count()))
    .then(() => load(false))
    .then(() => console.log("without it:", count()));
</script>
```

## コンテナの属性

| 属性 | 効果 |
|---|---|
| `class="nanomd"` | すべてのスタイルを適用します。`html()` の出力はこのコンテナの中に入れます |
| `data-mode="dark"` | ダークを強制します |
| `data-mode="light"` | ライトを強制します。指定しない場合はシステムの `prefers-color-scheme` に従います |
| `data-fill="1"` | コンテナを絶対配置にし、最も近い位置指定された祖先要素を埋めます |

## CSS 変数

`.nanomd` はこれらの変数を自身に定義しているため、祖先で設定した値は置き換えられます。`.nanomd` 要素の上で、インラインの `style` か、`.nanomd[data-mode="dark"]` 以上の詳細度を持つセレクターで上書きすると、ダークモードでも上書きが保たれます：

| 変数 | 用途 |
|---|---|
| `--text`、`--text-color`、`--ink` | 本文、アラートのテキスト、太字、表のテキスト |
| `--accent` | リンク、引用の枠線、脚注の参照 |
| `--gray`、`--gray-2`、`--gray-3` | 表のストライプ行とコードスパン・`<kbd>` の背景、枠線、補助テキストと `<small>` |
| `--code-bg`、`--code-hover` | コードブロックの背景、ホバー時の背景 |
| `--code-success`、`--code-error` | コピー成功時と失敗時のコードの背景 |
| `--copy-bg` | コピーボタンの背景 |
| `--mark` | `==mark==` の背景 |
| `--alert-note`、`--alert-tip`、`--alert-important`、`--alert-warning`、`--alert-caution` | 5 種類のアラートの色。`--alert-tip` は `<ins>` の下線にも使われます |

```demo
<div id="out" class="nanomd" data-mode="dark" style="--accent:#e11d48;--mark:#f59e0b;padding:16px">
</div>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse("> [!TIP]\n> Dark mode with a custom [accent](https://nanomd.pardn.io) and ==mark==.").html();
  addEventListener("load", () => console.log(getComputedStyle(out.querySelector(".md-link")).color));
</script>
```

## フォントサイズ

ブロック要素は固定の `rem` サイズを使うため、ホストページや `.nanomd` コンテナがどのフォントサイズを設定しても変わりません。段落とインライン書式はコンテナに従います：

| 要素 | フォントサイズ |
|---|---|
| 見出し `md-h1` から `md-h6` | `1.75rem`、`1.5rem`、`1.25rem`、`1.125rem`、`1rem`、`0.875rem` |
| リスト、リスト項目、引用、アラート、アラートのタイトル | `1rem` |
| 表のセル `th`、`td` と脚注セクション `md-footnotes` | `0.875rem` |
| インラインコード | `0.875rem`。表の中では `0.75rem` |
| コードブロック、ファイル名タブ、コピーボタン | `0.75rem` |
| 段落 `md-line` | `.nanomd` のフォントサイズを継承します |
| `del`、`b`、`strong`、`i`、`em`、`mark` | 親要素を継承します |
| `sub`、`sup` | 親要素に対して `smaller` |
| `kbd`、`small` | 親要素に対して `0.8em` |

`.nanomd` は `text-size-adjust: 100%` も設定しているため、iOS Safari などのモバイルブラウザは、横スクロールする表のように画面より広いブロック内のテキストを拡大しません。ピンチズームとシステムの文字サイズは引き続き適用されます。

下のコンテナは `font-size:20px` を設定しています。段落、太字、`sub` はそれに従い、リスト、引用、表、脚注は固定のサイズを保ちます。

```demo
<div id="out" class="nanomd" style="font-size:20px"></div>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse("Paragraph with **bold** and H~2~O[^1]\n\n- List item\n\n> Quote\n\n| A |\n|---|\n| cell |\n\n[^1]: Footnote").html();
  addEventListener("load", () => {
    for (const sel of [".md-line", ".md-bold", "sub", ".md-list li", ".md-quote", ".md-table td", ".md-footnotes"]) {
      console.log(sel, getComputedStyle(out.querySelector(sel)).fontSize);
    }
  });
</script>
```
