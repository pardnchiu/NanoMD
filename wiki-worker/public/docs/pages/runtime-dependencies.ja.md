# 依存関係と Refresh

`Init()` は Mermaid、KaTeX、Chart.js、highlight.js を必要に応じて読み込み、`Refresh()` はページ上のコンテナ内でそれらをレンダリングします。このページでは、両者の役割分担とブロックのフォールバックを説明します。

## Init

```javascript
MDParser.Init({ enable: { mermaid: true, latex: true, highlight: true, chartjs: true } })
  .then(() => MDParser.Refresh(container))
  .catch((err) => console.error(err.message));
```

| `enable` のキー | 読み込むもの | レンダリング対象 |
|---|---|---|
| `mermaid` | Mermaid 11.4.1 | ` ```mermaid ` |
| `latex` | KaTeX 0.16.11（JS と CSS） | ` ```math `、`$...$` |
| `highlight` | highlight.js 11.12.0（v2.0.13 より前は code-prettify） | highlight.js が言語を認識するコードブロック |
| `chartjs` | Chart.js 4.5.1 | ` ```chartjs ` |

第 2 引数で任意の URL（`mermaidjs`、`katexjs`、`katexcss`、`highlightjs`、`chartjs`）を上書きでき、それ以外は `DEFAULT_ENDPOINT` が使われます。各 URL は 1 回だけ挿入されます。読み込みに失敗すると、Promise は `[Unavailable] <url>: failed to load` で reject されます。Node.js では、`Init()` はオプションを設定するだけで何も読み込みません。

## Refresh

`Refresh(container)` はコンテナを次の順序で処理します。引数を省略すると `document` 全体を処理します。

| 項目 | 動作 |
|---|---|
| コピーボタン | クリックをバインドし、`pre` に 1 秒間 `success` / `error` を付けて、結果を `OnCopyClick` に渡します |
| ファイルリンク | `fileEndpoint` を呼び出すクリックをバインドします。[ファイルリンク](/ja/file-links) を参照してください |
| Chart.js | `data-chart` から描画します。先にページから外れたチャートを破棄します |
| KaTeX | ブロック数式とインライン数式 |
| highlight.js | highlight.js が言語タグを認識するコードブロックをハイライトします。タグのないブロックはそのままです |
| Mermaid | 構文を確認してから SVG を生成します |

コンテナはすでにドキュメント内にある必要があります。そうでない場合は何も処理されず、`[Invalid] container: not attached to the document` がログに出力されます。

## フォールバック

| ケース | 表示 |
|---|---|
| `Refresh()` が未呼び出し、または依存ライブラリが未読み込み | 通常のコードブロック |
| レンダリング成功 | ラッパーに `data-rendered` が付き、チャート、数式、図が表示されます。コードブロックは非表示になります |
| 不正な Mermaid 構文、ブロック数式、Chart.js の設定 | 通常のコードブロックに置き換えられます |
| 不正なインライン数式 | `$...$` のテキストに戻されます |

```demo
<div id="out" class="nanomd"></div>
<script>
  const md = "~~~math\n\\int_0^1 x\\,dx = \\frac{1}{2}\n~~~\n\nInline $a^2+b^2=c^2$, broken $\\frac{1}{$.";
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(md).html();
  console.log("before:", out.querySelectorAll("[data-rendered]").length);
  MDParser.Init({ enable: { latex: true } })
    .then(() => MDParser.Refresh(out))
    .then(() => console.log("after:", out.querySelectorAll("[data-rendered]").length))
    .catch((err) => console.error(err.message));
</script>
```
