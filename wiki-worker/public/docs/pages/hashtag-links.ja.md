# ハッシュタグリンク

`hashtagEndpoint` を設定すると、ドキュメント内の `#tag` が、独自のタグページなど指定した URL へのリンクになります。このページでは、タグの認識方法とエンドポイントの設定方法を説明します。

## 認識されるタグ

| 構文 | 例 |
|---|---|
| `#` の後に任意の文字体系の文字、数字、結合記号、`_` が続く | `#nanomd`、`#中文標籤`、`#123`、`#snake_case` |
| 全角の `＃` | `＃全形` |
| 他のインラインスタイルの中 | `**#bold**` |
| 見出しのテキストの中 | `# heading #tag` |

タグは文字、数字、結合記号、`_` 以外の最初の文字で終わるため、`#tag.` の `.` はリンクの外に残ります。

| タグにならないもの | 例 |
|---|---|
| 文字、数字、`_`、`&`、`#`、`/` の直後の `#` | `a#b`、`&#123;`、`##x` |
| URL のフラグメント | `https://nanomd.pardn.io/#frag` |
| コードスパンとインライン数式 | `` `#code` ``、`$#x$` |
| エスケープされたもの | `\#escaped` |
| リンクテキストの中 | `[label #x](https://nanomd.pardn.io)` |

## 設定

```javascript
MDParser.Init({ hashtagEndpoint: "/tags/{tag}" });
```

| 項目 | ルール |
|---|---|
| `{tag}` | `#` を除いたタグの `encodeURIComponent(tag)` に置き換えられます。複数回書けます |
| 未設定 | `#tag` はプレーンテキストとして表示され、元の `#` または `＃` が残ります |
| 文字列でない、または `{tag}` がない | `[Invalid] hashtagEndpoint: must be a string containing {tag}` をログに出力し、未設定として扱います |
| 出力 | `<a href="..." target="_blank" rel="noopener" class="md-link md-hashtag">#tag</a>` |
| AST | エンドポイントの設定に関係なく `{ type: "link", tag: "hashtag", href: "tag", children: [{ type: "text", value: "#tag" }] }` |

エンドポイントは `html()` の実行時に読まれるため、`hashtagEndpoint` を設定した後で `Parse().html()` を再度呼んでください。

## 例

### hashtagEndpoint なし

タグはプレーンテキストのままです。

```demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
Tags: #nanomd #中文標籤 ＃全形 #123
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  console.log(out.querySelectorAll(".md-hashtag").length);
</script>
```

### hashtagEndpoint あり

タグが `md-hashtag` のリンクになります。2 行目は変換されないものを示しています。

```demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
Tags: #nanomd #中文標籤 ＃全形 #123, **#bold**

Not tags: a#b, &#123;, https://nanomd.pardn.io/#frag, `#code`, \#escaped, [label #x](https://nanomd.pardn.io)
</script>
<script>
  const out = document.getElementById("out");
  MDParser.Init({ hashtagEndpoint: "https://github.com/topics/{tag}" });
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  console.log([...out.querySelectorAll(".md-hashtag")].map((a) => a.getAttribute("href")).join("\n"));
</script>
```
