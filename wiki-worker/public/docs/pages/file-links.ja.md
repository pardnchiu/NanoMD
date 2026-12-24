# ファイルリンク

`fileEndpoint` を設定すると、ドキュメント内のローカルファイルパスが、指定した URL を呼び出すクリック可能なリンクになります。このページでは、パスの認識方法とエンドポイントの設定方法を説明します。

## 認識されるパス

| 構文 | 例 |
|---|---|
| `~/` で始まる | `~/Desktop/test.md` |
| 2 階層以上のディレクトリを含む絶対パス | `/Users/pardn/a/b.go` |
| ファイル拡張子のある絶対パス | `/tmp/demo.png` |
| 上記のいずれかをコードスパン内に書いたもの | `` `/tmp/demo.png` `` |

パスには中国語、日本語、韓国語などの文字を含められます。末尾の `.` や `/` はパスに含まれません。

## 設定

```javascript
MDParser.Init({ fileEndpoint: "http://localhost:3000/v1/file/open?path={filepath}" });
```

| 項目 | ルール |
|---|---|
| `{filepath}` | クリック時に `encodeURIComponent(path)` に置き換えられます。複数回書けます |
| 未設定 | パスはリンクのないプレーンテキストとして表示されます。コードスパン内のパスは `<code>` のまま残ります |
| 文字列でない、または `{filepath}` がない | `[Invalid] fileEndpoint: must be a string containing {filepath}` をログに出力し、未設定として扱います |
| 出力 | `<a class="md-link md-file-link" data-path="...">` |
| クリック | `Refresh()` がバインドした後、`fetch()` が置き換え後の URL を呼び出します |
| エラー | 2xx 以外は `[Upstream] <url>: HTTP <status>`、接続失敗は `[Unavailable] <url>: <reason>` をログに出力します |

`fileEndpoint` を設定した後で `Parse().html()` を再度呼ぶと、パスがリンクとして表示されます。

## 例

### fileEndpoint なし

ASCII 以外の文字を含むパスも含め、パスはプレーンテキストのままです。

```demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
Paths: ~/Desktop/test.md, /Users/pardn/a/b.go, `/tmp/demo.png`

Non-ASCII paths: /Users/pardn/Desktop/截圖2026-10-19凌晨1.03.32.png, ~/문서/보고서.md, /Users/pardn/ドキュメント/メモ.txt
</script>
<script>
  const out = document.getElementById("out");
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Refresh(out);
</script>
```

### fileEndpoint あり

同じパスが `md-file-link` のアンカーになり、クリックするとエンドポイントが呼び出されます。

```demo
<div id="out" class="nanomd"></div>
<script type="text/markdown" id="md">
Paths: ~/Desktop/test.md, /Users/pardn/a/b.go, `/tmp/demo.png`

Non-ASCII paths: /Users/pardn/Desktop/截圖2026-10-19凌晨1.03.32.png, ~/문서/보고서.md, /Users/pardn/ドキュメント/メモ.txt
</script>
<script>
  const out = document.getElementById("out");
  MDParser.Init({ fileEndpoint: "https://example.com/open?path={filepath}" });
  out.innerHTML = MDParser.Parse(document.getElementById("md").textContent).html();
  MDParser.Refresh(out);
  console.log([...out.querySelectorAll(".md-file-link")].map((a) => a.dataset.path).join("\n"));
</script>
```
