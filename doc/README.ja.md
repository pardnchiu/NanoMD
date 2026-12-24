最終更新：2026-12-24

> [!NOTE]
> この README は [SKILL](https://github.com/agenvoy/skill-readme-generate) によって生成されました。

---

<p align="center">
<strong>FAST MARKDOWN TO AST AND HTML IN ONE PARSER!</strong>
</p>

<p align="center">
<a href="https://www.npmjs.com/package/@pardnchiu/nanomd"><img src="https://img.shields.io/npm/v/@pardnchiu/nanomd?include_prereleases&style=for-the-badge" alt="npm"></a>
<a href="https://www.jsdelivr.com/package/npm/@pardnchiu/nanomd"><img src="https://img.shields.io/jsdelivr/npm/hm/@pardnchiu/nanomd?include_prereleases&style=for-the-badge" alt="Downloads"></a>
<a href="https://www.npmjs.com/package/@pardnchiu/nanomd"><img src="https://img.shields.io/npm/l/@pardnchiu/nanomd?include_prereleases&style=for-the-badge" alt="License"></a>
</p>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/nanomd/pdklinlfmpobpakengplkhbbneaamijd"><img src="./chrome_web_store.svg" alt="Available in the Chrome Web Store" height="48"></a>
</p>

<p align="center">
<a href="../README.md">English</a> · <a href="./README.zh.md">繁體中文</a> · <strong>日本語</strong> · <a href="./README.ko.md">한국어</a> · <a href="https://nanomd.pardn.io/ja/">ドキュメント</a>
</p>

---

> ブラウザと Node で動く Markdown → HTML パーサーです。script タグ 1 つか import 1 行で導入でき、JSON AST、Mermaid／KaTeX／Chart.js のオンデマンド描画、サニタイズ済みの出力を備えています

## 目次

- [機能](#機能)
- [ベンチマーク](#ベンチマーク)
- [Chrome 拡張機能](#chrome-拡張機能)
- [アーキテクチャ](#アーキテクチャ)
- [ライセンス](#ライセンス)
- [Author](#author)

## 機能

> `npm i @pardnchiu/nanomd` · [ドキュメント](./doc.ja.md) · [v1 の廃止](./v1-deprecated.md) · [ドキュメントサイト](https://nanomd.pardn.io/)

- **シングルパスの行パーサー** — 各行を 1 回だけ走査してツリー全体を構築します。4 MB のドキュメントを約 90 ms で描画でき、v1 より 30 倍以上、1 MB では 380 倍以上高速です。
- **レンダラーに依存しない AST** — `Parse()` はノードツリーを返し、`json()` はそれをプレーンなデータとしてコピーします。Web と SSR は `html()` をそのまま使い、iOS や Flutter 向けのネイティブレンダラーも同じ出力の上に構築できます。
- **GFM を超える拡張構文** — 脚注、参照リンク、GitHub アラート、タスクリスト、インライン数式とブロック数式、画像サイズ指定、動画埋め込み、`#tag` リンク、Markdown と混在できるインライン HTML タグを標準で備えています。
- **フォールバック付きのオンデマンド依存関係** — 有効にした Mermaid、KaTeX、Chart.js、highlight.js だけを読み込み、不正なブロックは通常のコードブロックにフォールバックします。
- **デフォルトで安全** — テキストと属性は出力時にエスケープされ、生の HTML からは危険なタグ、イベント属性、`javascript:` URL が取り除かれます。

## ベンチマーク

[ドキュメントサイト](https://nanomd.pardn.io/)のドキュメントページを 1 つのドキュメントに結合し、各サイズになるまで繰り返したものを、macOS 上の headless Chrome 155 で v1.11.6、v2、marked 18.1.1 を使って HTML に描画しました。各ケースは 5 回のウォームアップ後、1.5 秒以上繰り返して平均を表示します。3 秒を超える呼び出しは 1 回だけ計測し、15 秒を超えるものはタイムアウトとして記録します。並べての描画比較とブラウザ内ベンチマークは [NanoMD vs marked](https://nanomd.pardn.io/vs-marked) を参照してください。

| サイズ   | v1.11.6 `new MDParser().parse()` | v2 `Parse().html()` | marked `marked.parse()` | v1 / v2      | marked / v2 |
| -------- | -------------------------------- | ------------------- | ----------------------- | ------------ | ----------- |
| 6.1 KB   | 3.23 ms                          | 0.097 ms            | 0.127 ms                | 33×          | 1.30×       |
| 42.2 KB  | 26.9 ms                          | 0.87 ms             | 1.08 ms                 | 31×          | 1.24×       |
| 405.2 KB | 1,402 ms                         | 9.15 ms             | 10.2 ms                 | 153×         | 1.11×       |
| 1.00 MB  | 8,853 ms                         | 23.1 ms             | 26.3 ms                 | 383×         | 1.14×       |
| 2.00 MB  | タイムアウト（15 s 超）          | 44.6 ms             | 53.9 ms                 | タイムアウト | 1.21×       |
| 4.00 MB  | タイムアウト（15 s 超）          | 88.3 ms             | 101.7 ms                | タイムアウト | 1.15×       |

Apple Silicon Mac の Node.js 26 で v2 と markdown-it 15.0.3 を 4 KB から 40 MB まで比較しました。`bench/sample.md` を各サイズまで繰り返し、ライブラリとサイズの組み合わせごとに別プロセスで実行し、合計 1 秒以上になる最大 50 回の中央値を表示します。`npm run bench` で再現できます。構文の違いと並べての描画は [NanoMD vs markdown-it](https://nanomd.pardn.io/ja/vs-markdown-it) を参照してください。

| サイズ | v2 `Parse().html()` | markdown-it `md.render()` | markdown-it / v2 |
| --- | --- | --- | --- |
| 4 KB | 0.17 ms | 0.32 ms | 1.83× |
| 40 KB | 1.56 ms | 2.49 ms | 1.60× |
| 400 KB | 17.0 ms | 29.1 ms | 1.71× |
| 4 MB | 176 ms | 314 ms | 1.78× |
| 40 MB | 1.90 s | 3.36 s | 1.77× |

## Chrome 拡張機能

> [Chrome ウェブストア](https://chromewebstore.google.com/detail/nanomd/pdklinlfmpobpakengplkhbbneaamijd) · [ガイド](https://nanomd.pardn.io/chrome-extension) · [プライバシーポリシー](https://nanomd.pardn.io/chrome-extension-privacy)

ローカルの `.md` または `.markdown` ファイルを Chrome で開くと、NanoMD がこのパーサーで描画します。左のエディタにソースが表示され、右のプレビューは入力に合わせて更新されます。Mermaid、KaTeX、Chart.js、コードハイライトは拡張機能に同梱されています。`Cmd/Ctrl + S` で編集内容を選んだファイルに書き戻し、タブのタイトルの `●` は未保存の変更があることを示します。

> [!IMPORTANT]
> Chrome はデフォルトで拡張機能を `file://` ページで動作させません。インストール後に `chrome://extensions` を開き、NanoMD の **詳細** をクリックして **ファイルの URL へのアクセスを許可する** をオンにしてください。オンにしないとファイルはプレーンテキストのままです。

## アーキテクチャ

> [アーキテクチャ全体](./architecture.ja.md)

```mermaid
graph LR
    Input[Markdown テキスト] --> Block[ブロック解析 ParseLines]
    Block --> Inline[インライン解析 ParseInline]
    Inline --> Post[脚注と参照リンクの後処理]
    Post --> AST[AST]
    AST --> HTML["AST.html()"]
    AST --> JSON["AST.json()"]
    AST --> Native["ネイティブ描画 iOS/Flutter（各自で実装）"]
    HTML --> Refresh["Refresh() 依存関係の描画"]
    Init["Init() 依存関係を読み込む"] --> Refresh
```

## ライセンス

このプロジェクトは [MIT LICENSE](../LICENSE) の下でライセンスされています。

## Author

Just [open an issue](https://github.com/pardnchiu/NanoMD/issues/new) to share an idea.

<a href="https://github.com/pardnchiu/NanoMD/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=pardnchiu/NanoMD&cache_bust=2026-10-20" alt="NanoMD contributors" />
</a>

---

©️ 2024 [邱敬幃 Pardn Chiu](https://www.linkedin.com/in/pardnchiu)
