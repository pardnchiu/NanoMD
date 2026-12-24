# v1 の廃止

v2 に含まれるのは Markdown パーサー `MDParser` だけです。このページでは、削除された v1 の API、その代替手段、移行例、v1 と v2 のベンチマークをまとめます。

## 旧名称：PDMarkdownKit

NanoMD は最初 `pdmarkdownkit` として npm に公開されました。1.8.1（2024-11-29）からは `@pardnchiu/nanomd` として公開されています。`pdmarkdownkit` は 1.8.2 で止まり、それ以降のリリースはすべて新しい名前でのみ公開されています。まだ `pdmarkdownkit` をインストールしているプロジェクトには v1 のエディタとビューアが入るため、このページに沿って v2 へ移行できます。

```bash
npm uninstall pdmarkdownkit
npm i @pardnchiu/nanomd
```

## v1 を使い続ける

Removed in v2.0.0：v1 の `MDEditor`、`MDViewer`、`MDParser` クラスは 1.x にのみ残り、新機能は追加されません。エディタが必要なプロジェクトは 1.11.6 に固定します：

```html
<script src="https://cdn.jsdelivr.net/npm/@pardnchiu/nanomd@1.11.6/dist/NanoMD.js"></script>
```

```bash
npm i @pardnchiu/nanomd@1.11.6
```

バージョンは正確に固定してください。`@latest` やバージョンなしの URL は v2 に解決されます。

## 削除された API

| v1 | 削除 | v2 での代替 |
|---|---|---|
| `MDEditor` | Removed in v2.0.0 | `<textarea>`、CodeMirror、Monaco などのエディタを使い、その内容を `MDParser.Parse()` に渡します |
| `MDViewer` | Removed in v2.0.0 | `container.innerHTML = MDParser.Parse(text).html()` を設定し、`MDParser.Refresh(container)` を呼び出します |
| `new MDParser({ standard }).parse(text)` | Removed in v2.0.0 | `MDParser.Parse(text).html()`。`standard` オプションはなくなり、常にすべての構文が有効です |
| `PDMarkdownEditor` | Removed in v2.0.0 | 公開された代替手段はありません |
| ESM エクスポート `editor`、`viewer` | Removed in v2.0.0 | `import { MDParser } from "@pardnchiu/nanomd"` |
| `sync.editor`、`sync.delay`、`sync.scroll` | Removed in v2.0.0 | 入力を監視して自分でデバウンスします。下の移行例を参照してください |
| `emptyContent` | Removed in v2.0.0 | 内容が空のときに何を描画するかは呼び出し側が決めます |
| `hashtag.path`、`hashtag.target` | Removed in v2.0.0 | `MDParser.Init({ hashtagEndpoint: "/tags/{tag}" })`。[ハッシュタグリンク](/ja/hashtag-links)を参照してください |
| `changeMode()`、`style.mode` | Removed in v2.0.0 | `.nanomd` コンテナに `data-mode` を設定します。[テーマ](/ja/theming)を参照してください |
| `style.fill` | Removed in v2.0.0 | `.nanomd` コンテナに `data-fill="1"` を設定します |
| `download()`、`openfile()`、`undo()`、`redo()`、キーボードショートカットとツールバー | Removed in v2.0.0 | `MDEditor` とともに削除されました。公開された代替手段はありません |

## ファイルとスタイル

| v1 | v2 |
|---|---|
| `dist/NanoMD.js` | `dist/parser.js`（グローバル `MDParser`） |
| `dist/NanoMD.esm.js` | `dist/parser.esm.js` |
| `dist/NanoMD.css`、`dist/NanoMD-output.css` | `dist/parser.css`。`parser.js` が同じディレクトリから自動で読み込みます |
| コンテナのクラス `.pd-md-viewer` | `.nanomd` |
| 読み込み時に挿入される Material Symbols、Mermaid、code-prettify | `MDParser.Init({ enable })` でオンデマンドに読み込みます。[依存関係と Refresh](/ja/runtime-dependencies)を参照してください |

## 動作の変更

| 項目 | v1.11.6 | v2 |
|---|---|---|
| テキスト中の `$` | `@dollar@` として描画されます | そのまま描画されます。`$...$` の組はインライン数式です |
| YouTube/Vimeo のプレビュー | `hashtag.path` がないと生成されません | 埋め込みプレーヤーが常に追加されます |
| 生の HTML | サニタイズされません | 危険なタグ、イベント属性、`javascript:` URL が取り除かれます |
| 不正な Mermaid 構文 | Mermaid のエラー画像を表示します | 通常のコードブロックにフォールバックします |
| 実行環境 | ブラウザの DOM が必要です | `Parse()` と `html()` は Node.js と Workers で動作します |

## v1 と v2 の比較

このサイトのドキュメントページを 1 つのドキュメントに結合し、各サイズになるまで繰り返したものを、macOS 上の headless Chrome 155 で HTML に描画しました。各ケースは 5 回のウォームアップ後、1.5 秒以上繰り返して平均を表示します。3 秒を超える呼び出しは 1 回だけ計測し、15 秒を超えるものはタイムアウトとして記録します。

| サイズ | v1.11.6 `new MDParser().parse()` | v2 `Parse().html()` | v1 / v2 |
|---|---|---|---|
| 6.1 KB | 3.23 ms | 0.097 ms | 33× |
| 42.2 KB | 26.9 ms | 0.87 ms | 31× |
| 405.2 KB | 1,402 ms | 9.15 ms | 153× |
| 1.00 MB | 8,853 ms | 23.1 ms | 383× |
| 2.00 MB | タイムアウト（15 s 超） | 44.6 ms | タイムアウト |
| 4.00 MB | タイムアウト（15 s 超） | 88.3 ms | タイムアウト |

## 移行例

v1 のエディタとビューアの組み合わせは、v2 では任意のエディタとデバウンスした描画の組み合わせになります：

```demo
<textarea id="editor" rows="4" style="width:100%"># Hello

Edit me, the preview updates after you stop typing.</textarea>
<div id="viewer" class="nanomd"></div>
<script>
  const editor = document.getElementById("editor");
  const viewer = document.getElementById("viewer");
  let timer;

  function render() {
    viewer.innerHTML = MDParser.Parse(editor.value).html();
    MDParser.Refresh(viewer).catch((err) => console.error(err.message));
  }

  editor.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(render, 300);
  });
  render();
  console.log(viewer.querySelector(".md-h1").textContent);
</script>
```
