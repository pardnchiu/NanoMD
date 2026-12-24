# セキュリティ

`AST.html()` は出力時に内容をエスケープし、生 HTML をサニタイズします。このページでは、入力の種類ごとの処理を一覧にします。

## エスケープ

| 位置 | 処理 |
|---|---|
| テキスト、コードスパン、数式、コードブロック | `&` と `<` を実体参照に変換します |
| 属性（`href`、`src`、`title`、`alt`、`data-*`、言語タグ） | `&`、`<`、`"` を実体参照に変換します |
| 属性のないインライン HTML タグ（`<sup>...</sup>` など） | タグとして出力し、内容はエスケープします。[HTML タグ](/ja/syntax-inline)を参照してください |
| 行の途中にあるその他の HTML タグ | テキストとして出力します |

AST は元のテキストを保持し、エスケープは `html()` でのみ行われます。AST を独自にレンダリングするコードは、自分でエスケープする必要があります。

## リンクと URL

| 入力 | 結果 |
|---|---|
| `[x](javascript:alert(1))` など、`http(s)`、`mailto:`、`tel:` 以外のスキーム | リンクにならず、プレーンテキストのまま残ります |
| 相対パス、`#anchor` | リンクとして表示されます |
| `mailto:` / `tel:` のリンク | `target` も `rel` も付かず、同じページで開きます |
| その他のリンク | `target="_blank" rel="noopener"` が付きます |

## 生 HTML のサニタイズ

HTML タグで始まる行は、出力前に次のルールで処理されます。

| ルール | 例 |
|---|---|
| 危険なタグを削除（対になる内容も含む） | `<script>`、`<style>`、`<iframe>`、`<object>`、`<embed>`、`<form>`、`<link>`、`<meta>`、`<base>` |
| イベント属性を削除 | `onclick`、`onerror` など、空白の後に続くすべての `on*`。シングルクォート、ダブルクォート、クォートなしのいずれの形式も対象です。`/` でタグ名とつながった属性（`<svg/onload=...>` など）は一致しません |
| 危険な URL 属性を削除 | リテラル値が `javascript:`、`vbscript:`、`data:text/html` で始まる `href`、`src`、`xlink:href`、`action`、`formaction`。値は事前に実体参照のデコードをしないため、`jav&#x61;script:` は残ります |

これはルールベースのサニタイズです。まったく信頼できない内容を表示する場合は、DOMPurify などの専用サニタイザーと組み合わせてください。

## 例

### 生 HTML

生 HTML の行からイベント属性と `javascript:` の URL が取り除かれます。

```demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
<div onclick="alert(1)">raw HTML (onclick removed)</div>
<a href="javascript:alert(1)">javascript: href (removed)</a>

[x](javascript:alert(1)) stays text, and an unpaired <b> in text is escaped
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Refresh(out);
  console.log(out.innerHTML);
</script>
```
