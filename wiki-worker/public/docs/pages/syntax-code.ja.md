# コードと図

このページでは、コードブロックのフェンス規則と、追加の描画が行われる 3 種類のブロック `mermaid`、`math`、`chartjs` を説明します。

## フェンス

| 規則 | 説明 |
|---|---|
| 開始 | 3 個以上の `` ` `` または `~`。後ろに言語タグを付けられます |
| 終了 | 開始と同じ文字で、開始と同じ数以上 |
| 入れ子 | 外側により長いフェンスか別の文字のフェンスを使います。内側の ` ``` ` で途中で閉じることはありません |
| 言語タグ | 小文字に変換され、左上にラベルとして表示されます。よく使われる言語には `language-xxx` クラスも付きます |
| インデント | 最初の行に揃え、すべての行から同じ幅を取り除きます |
| 閉じていない場合 | ドキュメントの末尾まで続き、言語タグは付きません |

すべてのコードブロックにはコピーボタンがあり、クリック後 1 秒間 `copied` を表示します。結果は `OnCopyClick` が受け取ります。[API リファレンス](/ja/parser-api)を参照してください。

## ハイライト

`Init()` で `highlight` を有効にすると、`Refresh()` は highlight.js が認識する言語タグを持つすべてのコードブロックに色を付けます。`yaml` のように `language-xxx` の一覧にないタグも対象です（v2.0.13 以降）。タグがないブロックや未知のタグのブロックはプレーンなままです。複数行のコメントや文字列は行をまたいでも色が保たれます。

````demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
```go
func main() {
	fmt.Println(`raw
string`)
}
```

```yaml
on:
  push:
    branches: [main] # comment
```

```unknownlang
const a = 1;
```

```
const a = 1;
```
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Init({ enable: { highlight: true } })
    .then(() => MDParser.Refresh(out))
    .then(() => {
      for (const pre of out.querySelectorAll("pre")) {
        console.log(pre.getAttribute("name") || "(none)", pre.querySelector(".hljs-keyword, .hljs-string, .hljs-attr") ? "highlighted" : "plain");
      }
    })
    .catch((err) => console.error(err.message));
</script>
````

## 追加の描画が行われるブロック

言語タグは次のいずれかと完全に一致する必要があります（`mermaid-js`、`latex` などは通常のコードブロックです）：

| タグ | レンダラー | 内容 |
|---|---|---|
| `mermaid` | Mermaid | フローチャート、シーケンス図など Mermaid の構文 |
| `math` | KaTeX | ブロック数式 |
| `chartjs` | Chart.js | 文字列の `type` とオブジェクトの `data` を持つ JSON |

これらのブロックは `Refresh()` が描画するまで通常のコードブロックとして表示されます。構文が不正な場合、`chartjs` の設定が不完全な場合、依存関係が欠けている場合は、コードブロックのまま表示されます。

## 例

### フェンス

バッククォートとチルダのフェンス、入れ子のフェンス、より長い終了フェンス、リストの直後のフェンスです。

``````demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
```js
const a = "<b>not converted</b>";
```

~~~js
const b = "~~~ is also a code block";
~~~

~~~md
Inside ~~~ you can write ``` as is; only ~~~ closes it
```js
const c = 1;
```
~~~

````md
An outer fence of 4 backticks is not closed early by ```
```chartjs
{ "type": "bar" }
```
````

```
A closing fence can be longer
`````

- List item
~~~
~~~ right after a list is not merged into the item
~~~
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Init({ enable: { highlight: true } })
    .then(() => MDParser.Refresh(out))
    .catch((err) => console.error(err.message));
</script>
``````

### Mermaid

フローチャートとシーケンス図です。

````demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
```mermaid
flowchart LR
  A[Markdown input] --> B{Block?}
  B -->|Yes| C[ParseLines]
  B -->|No| D[ParseInline]
  C --> E["html()"]
  D --> E
```

```mermaid
sequenceDiagram
  User->>Editor: type text
  Editor->>Parser: Parse()
  Parser-->>Editor: AST
```
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Init({ enable: { mermaid: true } })
    .then(() => MDParser.Refresh(out))
    .catch((err) => console.error(err.message));
</script>
````

### ブロック数式

KaTeX のディスプレイ数式です。

````demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
```math
\int_0^\infty e^{-x^2} \, dx = \frac{\sqrt{\pi}}{2}
```
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Init({ enable: { latex: true } })
    .then(() => MDParser.Refresh(out))
    .catch((err) => console.error(err.message));
</script>
````

### Chart.js

JSON から描画する棒グラフ、円グラフ、バブルチャートです。

````demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
```chartjs
{
  "type": "bar",
  "data": {
    "labels": ["Red", "Blue", "Yellow", "Green", "Purple", "Orange"],
    "datasets": [{ "label": "# test", "data": [12, 19, 3, 5, 2, 3] }]
  }
}
```

```chartjs
{
  "type": "pie",
  "data": {
    "labels": ["A", "B", "C"],
    "datasets": [{ "data": [30, 50, 20] }]
  }
}
```

```chartjs
{
  "type": "bubble",
  "data": {
    "datasets": [
      { "label": "A", "data": [{ "x": 10, "y": 20, "r": 8 }, { "x": 25, "y": 35, "r": 15 }, { "x": 40, "y": 10, "r": 5 }] },
      { "label": "B", "data": [{ "x": 15, "y": 30, "r": 10 }, { "x": 30, "y": 15, "r": 12 }, { "x": 45, "y": 40, "r": 6 }] }
    ]
  }
}
```
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Init({ enable: { chartjs: true } })
    .then(() => MDParser.Refresh(out))
    .catch((err) => console.error(err.message));
</script>
````

### 完全一致の言語タグ

追加の描画が行われるのは `mermaid`、`math`、`chartjs` だけです。以下は通常のコードブロックのままです。

````demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
```latex
E = mc^2
```

```mathjax
E = mc^2
```

```mermaid-js
flowchart LR
  A --> B
```
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Init({ enable: { mermaid: true, latex: true, highlight: true } })
    .then(() => MDParser.Refresh(out))
    .catch((err) => console.error(err.message));
</script>
````

### フォールバック

不正な Mermaid、不正な数式、`data` のないチャート、未登録のチャートタイプは、すべてコードブロックにフォールバックします。

````demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
```mermaid
This is not Mermaid syntax
```

```math
\frac{1}{
```

```chartjs
{ "type": "bar" }
```

```chartjs
{ "type": "unknown", "data": { "datasets": [{ "data": [1, 2, 3] }] } }
```
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Init({ enable: { mermaid: true, latex: true, chartjs: true } })
    .then(() => MDParser.Refresh(out))
    .then(() => { console.log("rendered:", out.querySelectorAll("[data-rendered]").length, "code blocks:", out.querySelectorAll(".nanomd > pre.prettyprint").length); })
    .catch((err) => console.error(err.message));
</script>
````
