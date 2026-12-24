# 脚注

このページでは、脚注の参照と定義、番号付けのルール、複数行の定義、解決されない参照を説明します。

## 構文

| 構文 | 補足 |
|---|---|
| `text[^1]`、`text[^note]` | 参照。`id` は数字でも単語でもよく、大文字と小文字を区別しません |
| `[^1]: content` | 定義。トップレベルでのみ判定されます。内容ではインライン書式を使え、他の脚注を参照できます |
| 定義の後のインデントされた行 | 同じ脚注に属し、複数の段落にわたって続けられます |
| 定義の後のインデントのないテキスト | 別のブロックが始まるまで同じ段落に結合されます |

## 出力

| ケース | 結果 |
|---|---|
| 定義のある参照 | `#md-fn-{index}` にリンクする `<sup class="md-footnote-ref">` |
| 番号付け | 最初に参照された順に 1、2、3...。同じ脚注を再び参照すると同じ番号が使われます |
| 脚注セクション | 末尾の `<section class="md-footnotes">`。各項目に `id="md-fn-{index}"` が付きます |
| 定義のない参照 | `[^id]` のテキストとしてそのまま出力されます |
| 一度も参照されない定義 | 出力されません |
| コード内またはエスケープされた `[^1]` | 参照として扱われません |

## 例

### 脚注

番号付きと名前付きの脚注、繰り返しと大文字小文字の異なる参照、未定義の参照、脚注内の脚注、使われない定義です。

```demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
Footnotes: first[^1], named[^note], again[^1], different case[^NOTE], undefined[^missing], not in code `[^1]`, escaped \[^1]

[^note]: Named footnote content with **bold**, referencing another footnote[^nested]
    Indented second paragraph

[^1]: First footnote content
continuing the same paragraph

[^nested]: A footnote referenced from a footnote

[^unused]: Unreferenced footnotes are not output
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Refresh(out);
</script>
```
