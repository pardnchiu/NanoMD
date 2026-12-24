# インライン書式

このページでは、太字、斜体、取り消し線、ハイライト、下付き、上付き、インライン HTML タグ、エスケープ、コードスパン、インライン数式を説明します。

## スタイル

| 構文 | 出力 | 補足 |
|---|---|---|
| `**bold**`、`__bold__` | `<span class="md-bold">` | 文字や数字に隣接する `__` は変換されません（`__init__x` など） |
| `*em*`、`_em_` | `<em>` | 文字や数字に挟まれた `_` は変換されません（`snake_case` など） |
| `***both***`、`___both___` | 斜体を囲む太字 | |
| `~~del~~` | `<del>` | |
| `==mark==` | `<mark>` | |
| `H~2~O` | `<sub>` | 内側に空白を入れません |
| `x^2^` | `<sup>` | 内側に空白を入れません |

スタイルは `**[link](https://nanomd.pardn.io)**` のようにリンクを囲めます。

## HTML タグ

対になったインライン HTML タグは Markdown と双方向に組み合わせられます。タグ内の Markdown はパースされ、スタイルやリンクテキストでタグを囲むこともできます（`<sup>**2**</sup>`、`**x<sup>2</sup>**` など）。v2.0.20 より前は、これらのタグはテキストとして表示され、行頭にある場合は行全体が生の HTML として保持されていました。

| タグ | 出力 |
|---|---|
| `<b>`、`<strong>` | `<span class="md-bold">` |
| `<i>`、`<em>` | `<em>` |
| `<s>`、`<del>` | `<del>` |
| `<mark>`、`<sub>`、`<sup>`、`<u>`、`<ins>`、`<kbd>`、`<small>` | 同じタグ |

開始タグと終了タグは同じ行にあり、属性を持たない必要があります。大文字と小文字は区別されず、入れ子にできます。行の途中では、対になっていないタグ、属性付きのタグ、`<span>` や `<code>` などその他のタグはテキストとして出力されます。上記のタグで始まり、同じ行に `<br>` 以外の別のタグ（`<a>` など）を含む行は、行全体が生の HTML のままです。[生の HTML](/ja/syntax-blocks)を参照してください。

## エスケープ

バックスラッシュの後に ASCII の記号を続けると、その文字がそのまま出力されます。`\*`、`\_`、`` \` ``、`\[`、`\$`、`\\` などです。

## コードスパン

| 構文 | 補足 |
|---|---|
| `` `code` `` | 内容はそれ以上パースされません |
| `` **bold `code`** `` | コードスパンは太字、斜体、取り消し線などのスタイルの中に置けます。コード内の `**` はスタイルを閉じません |
| ```` `` a`b `` ```` | 開きと閉じのバッククォート数が一致すれば、それより短いバッククォート列を囲めます |
| 内容の両側に空白が 1 つずつある | 両側から空白を 1 つずつ除去するため、内容をバッククォートで始められます |
| 内容がファイルパス | `fileEndpoint` を設定するとファイルリンクになります。[ファイルリンク](/ja/file-links) を参照してください |

## インライン数式

`$...$` は `md-math-inline` を出力し、KaTeX を有効にすると `Refresh()` がそれをレンダリングします。[依存関係と Refresh](/ja/runtime-dependencies) を参照してください。次のものは変換されません。

| 構文 | 理由 |
|---|---|
| `$5 and $10` | 閉じの `$` の後に数字が続いています |
| `$ a $` | `$` の内側に空白があります |
| `$$a$$` | `$` が 2 つ連続しています |
| `\$` | エスケープされています |

## 例

### スタイル

すべてのインラインスタイルを 1 つの段落にまとめた例です。

```demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
Inline: **bold**, __bold__, *italic*, _italic_, ***bold italic***, ___bold italic___, ~~deleted~~, ==marked==, H~2~O, x^2^, `code`
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Refresh(out);
</script>
```

### HTML タグ

Markdown を囲むタグ、Markdown に囲まれたタグ、入れ子、テキストのまま残る例です。

```demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
Around Markdown: <mark>**bold** and *italic*</mark>, H<sub>**2**</sub>O, <kbd>**Ctrl**</kbd> + <kbd>C</kbd>, <del>$99</del> <ins>**$49**</ins>, <small>a note with `code`</small>

Inside Markdown: **x<sup>2</sup>**, ==H<sub>2</sub>O==, [H<sub>2</sub>O](https://nanomd.pardn.io)

Nested: <b><i>bold italic</i></b>, <mark>a <sup>**b**</sup> c</mark>

Stays text: `<sup>code</sup>`, <span>other tag</span>, <sup>unpaired
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Refresh(out);
</script>
```

### エスケープと変換されないもの

エスケープした記号と、意図的にプレーンテキストのまま残るパターンです。

```demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
Escapes: \*not italic\*, \_\_not bold\_\_, \`not code\`, \[not a link\](https://a.com), \\ a backslash itself

Not converted: snake_case_name, __init__x, 2^10 and 3^ x, `a*b*c`
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Refresh(out);
</script>
```

### コードスパン

複数バッククォートのコードスパン、対応しないバッククォート列、スタイル内のコードです。

`````demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
Multi-backtick code: ```abc```, `` a`b ``, `` ``` ``, ``mismatched`, ```` a lone backtick run

Inside styles: **bold `code` here**, *`italic code`*, ~~`struck code`~~, **a `**` b**
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Refresh(out);
</script>
`````

### インライン数式

インライン数式は KaTeX でレンダリングされます。不正な数式は `$...$` に戻り、金額はテキストのまま残ります。

```demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
Inline math: $E=mc^2$, $\frac{a}{b}$, $x_1 + x_2^{*}$, $\{a, b\}$, $\frac{1}{$ shows the source when invalid

Not math: prices $5 and $10, \$escaped\$, `$inside code$`, $ spaced $, $$a$$
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Init({ enable: { latex: true } })
    .then(() => MDParser.Refresh(out))
    .catch((err) => console.error(err.message));
</script>
```
