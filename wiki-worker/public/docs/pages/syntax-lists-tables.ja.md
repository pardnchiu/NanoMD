# リストと表

このページでは、箇条書き、番号付き、入れ子、タスクの各リスト、インデント幅の設定、列の配置を指定できる表を説明します。

## リスト

| 構文 | 出力 |
|---|---|
| `- item`、`* item` | `<ul class="md-list">` |
| `1. item` | `<ol class="md-list">` |
| `3. item` | `<ol class="md-list" start="3">`。最初の項目の番号がリストの開始番号になります（v2.0.12 以降） |
| `- [ ] todo`、`- [x] done`、`- [X] done` | 無効化されたチェックボックス付きの `<li class="md-task">` |
| 親よりインデントが深い | 入れ子のリスト。マーカーは深さによって変わり、`ul` は disc、circle、square、`+`、`-`、`>`、`ol` は decimal、upper-alpha、lower-alpha、upper-roman、lower-roman、`>` を使います |
| 次の行にインデントされた内容 | 同じ項目に属し、どのブロックも置けます |
| 次の行にインデントのないテキスト | 別のブロックが始まるまで、その項目の段落に結合されます |

## インデント幅

リストは列幅で入れ子を判定し、タブの幅は `Init({ indent })` で決まります（既定は 4）。タブで入れ子にしたリストは、`indent: 2` では異なる階層として読まれます。[API リファレンス](/ja/parser-api) を参照してください。

## 表

1 行目がヘッダー、2 行目が区切り行です。各セルは `-` で構成し、配置を指定するには両側のいずれかに `:` を付けます。

| 区切り | 配置 |
|---|---|
| `---` | なし |
| `:---` | 左寄せ |
| `:---:` | 中央 |
| `---:` | 右寄せ |

セルではインライン書式を使えます。表は内容に合わせた幅になり、セルは `40rem` に達すると折り返し、ページより広い場合は `md-table-wrap` の中で横スクロールします。セル内でリテラルの `|` を書くには `\|` を使います。これはコードスパン内や行末でも機能します。

## 例

### リスト

入れ子の箇条書き、番号付き項目、3 から始まる番号付きリスト、タスク項目です。

```demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
- Item one
- Item two
  - Nested item
- Item three

1. First
2. Second

A list starting at three:

3. Third
4. Fourth

- [ ] Todo
- [x] Done
- [X] Uppercase X also counts
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Refresh(out);
</script>
```

### 入れ子のマーカー

`ul` と `ol` の 6 階層で、階層ごとに異なるマーカーが付きます。

```demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
- Level 1
  - Level 2
    - Level 3
      - Level 4
        - Level 5
          - Level 6

1. Level 1
   1. Level 2
      1. Level 3
         1. Level 4
            1. Level 5
               1. Level 6
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Refresh(out);
</script>
```

### インデント 4

タブでインデントした項目は、内容が 4 列目から始まる項目の下に入れ子になります。

```demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
1.  Ordered item, content starts at column 4
	- Nested item indented with a tab
</script>
<script>
  const out = document.getElementById("out");
  MDParser.Init({ indent: 4 });
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Refresh(out);
</script>
```

### インデント 2

`indent: 2` では同じタブが 4 列目に届かないため、リストが 2 つに分かれます。

```demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
1.  Ordered item, content starts at column 4
	- Nested item indented with a tab
</script>
<script>
  const out = document.getElementById("out");
  MDParser.Init({ indent: 2 });
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Refresh(out);
</script>
```

### 表

列の配置、セル内のインライン書式、1 つのセルに収まるエスケープした `\|` です。

```demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
| Field | Description |
|:---|---:|
| a | **bold** |
| b | `code` |
| c | a \| b |
| d | `x \| y` |
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Refresh(out);
  console.log("cells per row:", [...out.querySelectorAll("tr")].map((tr) => tr.children.length).join(" "));
</script>
```
