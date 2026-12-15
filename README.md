# 練習動画アップローダー | Track Video Uploader

陸上競技部の練習動画を、投稿ルールに沿って整理し、YouTubeへまとめて投稿するWebアプリです。

A browser-based tool for organizing track and field practice videos according to team posting rules and uploading them to YouTube.

このリポジトリはソースコードのみを公開しています。利用するチームは独自の環境にデプロイしてください。

Source code only. Each team deploys its own instance.

## 使い方 / How to use

スマートフォン・PCのブラウザから利用できます。部員が行う操作は、動画の選択、仕分け、順番の確認、アップロードの4ステップです。

Use the app on a mobile or desktop browser. Select videos, classify them, review their order, and upload.

> 以下は現行UIをもとに作成した説明用の画面例です。選手名・動画は架空のサンプルで、実際の投稿や部内データは含みません。 / The illustrations below are based on the current UI and use fictional athletes and sample videos. No real uploads or team data are shown.

### 1. ログインして動画を選択 / Sign in & select videos

配布されたID・パスワードでログインし、**動画を選択** からその日の練習動画をまとめて選びます。

Sign in with your team's credentials and select multiple practice videos with **動画を選択** (Select videos).

<img src="docs/screenshots/01-login.png" alt="ログイン画面例 / Sign-in screen example" width="360">

<img src="docs/screenshots/02-select.png" alt="動画選択画面例 / Video selection screen example" width="820">

### 2. 動画を仕分ける / Classify each video

プレビューを見ながら、撮影日時・ブロック（短短／短長）・距離や練習メニュー・何本目かを設定します。選手は任意です。

Check the preview and enter the capture time, training block (short or long sprint), workout/distance and repetition. Athletes are optional.

<img src="docs/screenshots/03-sort-video.png" alt="仕分け画面例：プレビュー、メニュー、本数、選手、タイトル / Classification screen example" width="820">

- **選手の検索:** ふりがなで検索できます。同じ練習日に確定した選手を履歴として優先し、通常は履歴とその他候補を合わせて20人まで表示します。各グループ内は入学年が大きい順（同学年は五十音順）です。検索は全名簿が対象で、選択中の選手は候補から消えません。 / Search the full roster by phonetic name. Confirmed athletes from that date appear first; the default display shows up to 20 athletes across both groups, ordered by descending enrollment year and then Japanese phonetic order within each group. Selected athletes remain visible.
- **入力の確定:** 「次へ」「前へ」または「一覧」で確定します。誤って選んで確定前に解除した選手は履歴に入りません。 / Navigate to another video or the list to confirm; deselected athletes are not added to history before confirmation.
- **引き継ぎ:** 同じ組・メニューなら「前の動画の設定を引き継ぐ」で入力を省略し、本数などを必要に応じて修正できます。 / Copy the previous video's settings and adjust as needed.
- **タイトル:** 自動生成されます。必要であれば直接編集し、「自動生成」で元に戻せます。 / Titles are generated automatically and can be edited or reset.

### 3. 投稿順を確認 / Review the posting order

「一覧・並べ替え」を開くと、動画は投稿ルール順に自動で整列しています。推定された組やタイトルを確認してください。

Open **一覧・並べ替え** (Review & sort). Videos are automatically arranged by posting rules; check titles and inferred groups.

<img src="docs/screenshots/04-review-order.png" alt="自動で組別・本数順に整列した一覧の画面例 / Automatically grouped and ordered videos" width="820">

- 順番が違う場合：ドラッグまたは ↑・↓ で手動変更。「自動順に戻す」で自動整列に戻せます。 / Drag or use arrows to adjust; reset to automatic order if needed.
- 入力内容を直す場合：「編集」を押します。チェックボックスで複数本を選んで一括変更も可能です。 / Use Edit or select multiple videos for batch editing.

### 4. YouTubeへアップロード / Upload to YouTube

順番とタイトルに問題がなければ **○本をアップロード** を押し、確認ダイアログで開始します。動画は限定公開で投稿され、月別プレイリストに登録されます。

Once everything is correct, select **Upload videos** and confirm. Videos are posted as unlisted and added to monthly playlists.

<img src="docs/screenshots/05-upload-demo.png" alt="アップロード完了の模擬画面例 / Simulated upload completion" width="820">

完了までタブを閉じないでください。中断した場合は画面内の「中断した投稿を再開」を使用します。完了後は「YouTubeで確認」から投稿を確認できます。

Keep the tab open until completion. If interrupted, use the resume button. After completion, verify the videos using the YouTube links.

*画像は完了状態の説明用イメージです。実際のYouTube投稿は行っていません。 / The completion screen is illustrative; no video was actually uploaded.*

### 5. 選手名簿（必要なときだけ） / Shared roster (when needed)

「選手名簿」タブで登録・編集できます。1人につき1行、カンマ区切りで入力し、**共通名簿に保存** を押します。変更は全端末に反映されます。

Open **選手名簿** (Athlete roster). Enter one comma-separated line per athlete and save to the shared roster.

```text
入学年,表示名,ふりがな
2023,山田,やまだたろう
2024,佐藤,さとうはなこ
2025,中村ゆ,なかむらゆう
```

実際に登録する際は見出し行を除きます。同姓の場合は識別できる表示名を使い、特殊な入学年（例：0）も数値順で扱います。 / Omit the header row when entering records. Use distinct display names for athletes with the same surname; special year values such as zero are sorted numerically.

<img src="docs/screenshots/06-roster.png" alt="共通選手名簿の入力例 / Shared roster screen example" width="820">

名簿は共通ですが、仕分けの下書きと選手候補の履歴は端末・ブラウザごとに保存されます。 / The roster is shared; drafts and candidate history are stored in the current browser.

## 投稿ルール / Posting rules

**タイトル / Title:** `yyyymmdd 距離本数名前` (e.g. `20260305 150①山田佐藤`).

- 短短 → 短長、メニュー実施順、組の順、組内の本数順。 / Short sprint before long sprint, workout execution order, group order, then repetition.
- 各組の1本目の撮影時刻で組順を決定し、組の入れ替えがある場合もできるだけ連続させます。 / Group order follows the capture time of the first repetition; related videos remain consecutive where possible.
- 選手未選択の場合は同じメニュー内の撮影順から組を推定。 / Unnamed groups are inferred from capture order within the workout.
- タイトル内の名前は入学年の数値が小さい順、同学年はふりがなの五十音順（読みがなければ表示名で暫定）。 / Names are sorted by ascending enrollment year, then Japanese phonetic order within that year (display name as fallback).

## Development / 開発・引き継ぎ

**Stack:** Vanilla HTML/CSS/JavaScript, Cloudflare Workers, Google Sheets API, YouTube Data API v3.

Node.js 22+:

```sh
node scripts/build.mjs
node test-sort.js
node test-worker.mjs
```

- `web/` — frontend and sorting logic / フロントエンド・並べ替え
- `worker/` — authentication, roster and resumable upload API / 認証・名簿・アップロードAPI
- `scripts/build.mjs` — bundle embedded frontend assets / フロントエンドのバンドル
- `wrangler.jsonc` — deployment configuration / デプロイ設定

## セルフホスティング / Self-hosting

### 1. ソースコード / Source code

必要なもの: Node.js 22以上、Git、Cloudflareアカウント、Google Cloudプロジェクト、管理権限のあるYouTubeチャンネルとGoogleスプレッドシート。

Requirements: Node.js 22+, Git, a Cloudflare account, a Google Cloud project, a YouTube channel you manage, and a spreadsheet you can edit.

```sh
git clone https://github.com/quirune/track-video-sorter.git
cd track-video-sorter
node scripts/build.mjs
node test-sort.js
node test-worker.mjs
```

`wrangler.jsonc` の `name` を自分のWorker名に変更してください（既存のWorkerを上書きしないこと）。 / Set `name` in `wrangler.jsonc` to your own unused Worker name.

### 2. Google連携 / Google integration

1. [Google Cloud Console](https://console.cloud.google.com/) で自分のプロジェクトを作成し、YouTube Data API v3とGoogle Sheets APIを有効化。 / Create your own project and enable both APIs.
2. OAuth同意画面を設定し、必要なスコープを登録。Web application形式のOAuthクライアントを作成し、リダイレクトURIに `https://developers.google.com/oauthplayground` を追加。 / Configure OAuth consent and create a Web application OAuth client with that redirect URI.
3. [OAuth 2.0 Playground](https://developers.google.com/oauthplayground/) の設定で自分のOAuthクライアントID・シークレットを使用、Server-side・Offlineを選択。次の2つのスコープをまとめて認可し、認可コードをトークンに交換してrefresh tokenを取得する。投稿対象のチャンネルと編集可能なスプレッドシートを持つ管理用Googleアカウントを使用する。 / Use your own OAuth client credentials, server-side flow and offline access. Authorize both scopes, exchange the code, and retain the refresh token securely. Select the intended YouTube channel and an account with spreadsheet edit access.

```text
https://www.googleapis.com/auth/youtube.force-ssl
https://www.googleapis.com/auth/spreadsheets
```

これらのスコープは動画・プレイリストやスプレッドシートを変更できるため、専用の管理アカウントを推奨します。 / These scopes permit writes to YouTube and spreadsheets; use a dedicated administrative account where practical.

**注意 / Important:** External OAuth apps in Testing mode may issue refresh tokens that expire after seven days. YouTube uploads from unverified API projects created after July 28, 2020 are restricted to private visibility until the required audit is completed. / 外部OAuthアプリがテスト状態の場合、refresh tokenは通常7日で失効します。また、2020年7月28日以降に作成された未確認のYouTube APIプロジェクトからのアップロードは監査完了まで非公開に制限されます。

See [Google OAuth documentation](https://developers.google.com/identity/protocols/oauth2/), [YouTube API revision history](https://developers.google.com/youtube/data/revision_history), and [Sheets API scopes](https://developers.google.com/workspace/sheets/api/scopes).

### 3. スプレッドシート / Spreadsheet

Create a new spreadsheet and the following tabs. Enter the header row exactly as shown; leave subsequent rows empty. / 新規スプレッドシートを作成し、次の2シートと1行目の見出しを用意します。2行目以降は空欄で構いません。

| Sheet | Header row |
| --- | --- |
| `MembersV2` | id, 入学年, 表示名, ふりがな |
| `UploadLog` | uploadedAt, capturedAt, date, athletes, menu, run, title, playlistName, playlistId, videoId, videoUrl, status, note |

The spreadsheet ID is the part between `/d/` and `/edit` in its URL. / スプレッドシートIDはURLの `/d/` と `/edit` の間です。

### 4. ローカル開発 / Local development

Create an untracked `.dev.vars` file at the repository root with your own values; all examples below are placeholders. / リポジトリ直下に自分の値を設定した `.dev.vars` を作成します（以下はダミー値）。

```dotenv
APP_USER="your-team-id"
APP_PASSWORD="replace-with-a-strong-password"
SESSION_SECRET="replace-with-a-long-random-secret"
GOOGLE_CLIENT_ID="your-client-id"
GOOGLE_CLIENT_SECRET="your-client-secret"
GOOGLE_REFRESH_TOKEN="your-refresh-token"
SPREADSHEET_ID="your-spreadsheet-id"
```

Generate the session secret locally, e.g. `openssl rand -hex 32`. Never commit this file or pass secret values as command arguments. / セッション秘密鍵は安全な乱数で生成し、ファイルや秘密値をGitHub・コマンド履歴に残さないでください。

```sh
npx wrangler dev
```

Open the local URL printed by Wrangler. The tests use mocked Google APIs; real requests, including uploads, use the configured Google account. Test against a separate channel or spreadsheet first. / Wranglerが表示するローカルURLを開きます。自動テストは模擬APIを使用しますが、画面での実操作は設定先に反映されるため検証用環境を使ってください。

### 5. デプロイ / Deploy

```sh
npx wrangler login
npx wrangler deploy
npx wrangler secret put APP_USER
npx wrangler secret put APP_PASSWORD
npx wrangler secret put SESSION_SECRET
npx wrangler secret put GOOGLE_CLIENT_ID
npx wrangler secret put GOOGLE_CLIENT_SECRET
npx wrangler secret put GOOGLE_REFRESH_TOKEN
npx wrangler secret put SPREADSHEET_ID
```

Enter each value at the prompt. The initial deployment cannot authenticate until secrets are configured. Share only the URL printed for your own deployment, privately with your team. / 各入力欄に秘密値を設定します。初回デプロイは秘密値の設定完了までログインできません。自分のデプロイURLだけを部内で共有します。

See [Cloudflare Workers secrets](https://developers.cloudflare.com/workers/configuration/secrets/). For optional continuous deployment, connect your own repository via Workers Builds with `main` as the production branch and `npx wrangler deploy` as the deployment command. The configured custom build runs the tests before deployment. Keep preview builds disabled unless separately secured. / 必要なら自分のGitHubリポジトリをWorkers Buildsに設定できます。

### 6. 動作確認 / Verification

- Confirm login and access to the shared roster; save a sample roster.
- After login, open `/api/channel` on your own deployment to verify the connected channel.
- Review upload order, then upload one harmless test video with permission and verify its visibility, monthly playlist placement and log row.
- Before distributing, configure additional login rate limiting appropriate to your hosting environment; the code's built-in rate limit is best-effort per Worker isolate.

ログイン、共有名簿、接続先チャンネル、テスト動画1本の公開範囲・プレイリスト・投稿ログ、スマホの動作とログインの追加レート制限を確認してから配布してください。

### Operations / 運用

- Keep credentials and OAuth tokens in Cloudflare Worker secrets, never in GitHub. / 秘密情報・選手名簿・動画はリポジトリに保存しない。
- Required secrets: `APP_USER`, `APP_PASSWORD`, `SESSION_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN`, `SPREADSHEET_ID`.
- Shared roster: `MembersV2`; legacy `Members` is imported only when necessary, without changes to the original sheet. Upload records: `UploadLog`. / 名簿の同時編集は避けること。
- Uploads use 8 MiB chunks and run sequentially. Monthly playlists use `YYYY.M`. Confirm newest-first playlist ordering in YouTube Studio. / 送信中はタブを閉じず、中断時は画面内の再開を使う。
- Before a release, verify login, roster access, upload and playlist placement on a test video with team approval, and mobile usability. Roll back in Cloudflare if needed. / 本番の実投稿テストは部の了承のもとで行い、必要に応じてロールバックする。
