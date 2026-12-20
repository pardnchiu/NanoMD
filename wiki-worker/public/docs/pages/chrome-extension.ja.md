# NanoMD Chrome 拡張機能

[NanoMD 拡張機能](https://chromewebstore.google.com/detail/nanomd/pdklinlfmpobpakengplkhbbneaamijd) は Chrome 用の Markdown ビューアで、このサイトで説明しているのと同じパーサーでローカルの Markdown ファイルをレンダリングします。`.md` ファイルを開くと、エディタと Markdown のライブプレビューが横に並び、コードもサーバーも必要ありません。

<a href="https://chromewebstore.google.com/detail/nanomd/pdklinlfmpobpakengplkhbbneaamijd"><img src="/static/image/chrome_web_store.svg" alt="Available in the Chrome Web Store" height="48"></a>

## インストール

1. [Chrome ウェブストア](https://chromewebstore.google.com/detail/nanomd/pdklinlfmpobpakengplkhbbneaamijd) から NanoMD をインストールします。
2. ファイルへのアクセスを有効にします（下記）。
3. `.md` または `.markdown` ファイルを Chrome にドラッグするか、その `file://` パスを開きます。

## ファイルへのアクセスを有効にする

> [!IMPORTANT]
> Chrome は既定で拡張機能を `file://` ページで動作させません。**ファイルの URL へのアクセスを許可する**（Allow access to file URLs）を有効にするまで NanoMD は実行されず、ファイルはプレーンテキストのままです。

1. `chrome://extensions` を開きます。
2. NanoMD の **詳細**（Details）をクリックします。
3. **ファイルの URL へのアクセスを許可する**（Allow access to file URLs）を有効にします。

すでに開いていた Markdown のタブは再読み込みしてください。

## 編集とプレビュー

| 領域 | 動作 |
|---|---|
| 左 | ファイルの内容を保持するソースエディタ |
| 右 | `MDParser.Parse().html()` でレンダリングしたプレビュー。入力が止まってから 200 ms 後に再レンダリングします |
| 下 | NanoMD リポジトリへのリンクを含むフッター |

[Mermaid、数式、Chart.js のブロック](/ja/syntax-code) を含め、このサイトのすべての構文がプレビューで動作します。Mermaid、KaTeX、Chart.js、code-prettify は拡張機能に同梱され、パッケージから読み込まれるため、図や数式はオフラインでもレンダリングされます。

## 保存

| 操作 | 結果 |
|---|---|
| エディタで入力する | タブのタイトルの前に `●` が表示されます |
| 最初の `Cmd/Ctrl + S` | 保存ダイアログが現在のファイル名を提案し、選んだファイルに書き込まれて `●` が消えます |
| 同じタブでの以降の `Cmd/Ctrl + S` | 確認なしで同じファイルを上書きします |
| ダイアログをキャンセルする | 何も書き込まれず、編集内容はエディタに残ります |

Chrome は `file://` ページに直接書き戻せないため、最初の保存では必ず保存先を尋ねます。上書きするには元のファイルを選んでください。タブを閉じたり再読み込みしたりすると、保存していない編集内容は破棄されます。

## 適用範囲

- `file:///*.md` と `file:///*.markdown` でのみ動作します。Web サイトから配信される Markdown はそのままです。
- 拡張機能の権限を要求せず、独自のリクエストも送信しません。ファイルに書かれたリモートの画像、動画、YouTube / Vimeo の埋め込みは、通常の Web ページと同じように読み込まれます。

データの取り扱いの詳細は [プライバシーポリシー](/ja/chrome-extension-privacy) を参照してください。
