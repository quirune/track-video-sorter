# 練習動画アップローダー | Track Video Uploader

陸上競技部の練習動画を、投稿ルールに沿って整理し、YouTubeへまとめて投稿するWebアプリです。

A browser-based tool for organizing track and field practice videos according to team posting rules and uploading them to YouTube.

このリポジトリはソースコードのみを公開しています。利用するチームは独自の環境にデプロイしてください。

Source code only. Each team deploys its own instance.

## 日本語

### 主な機能

- スマートフォン・PCから複数の動画を選択し、撮影日時・練習ブロック・距離・本数・選手を設定
- 投稿ルールに沿ったタイトル生成と自動並べ替え。必要に応じて手動調整
- 選手名の入力は任意。名前がない動画は同じメニュー内の撮影順から組を推定
- ふりがな検索と、同じ練習日に確定した選手の履歴を上限なしで優先表示
- Google Sheetsで共通の選手名簿を管理
- YouTubeへ限定公開で順次投稿し、月別プレイリストに登録

### 投稿ルール

タイトル形式：`yyyymmdd 距離本数名前`（例：`20260305 150①山田佐藤`）。

短短 → 短長、メニュー実施順、組の順、組内の本数順で整理します。組の順は各組の1本目の撮影時刻を基準とし、メンバーが変わった場合もできるだけ連続するように推定します。組の推定結果は投稿前に確認できます。

タイトル内の選手名は入学年の数値が小さい順、同学年はふりがなの五十音順です。ふりがなが未登録の場合は表示名で暫定的に並べます。

### 使い方

1. ログインし、動画をまとめて選択する。
2. 各動画のブロック・距離・本数・選手を設定する。
3. 「前へ」「次へ」や一覧への移動で選手を確定。同日の確定済み履歴が次の動画で優先される。
4. 一覧・並べ替えで内容と順番を確認し、アップロードする。

名簿の登録形式は1人1行の `入学年,表示名,ふりがな`。同姓の場合は識別できる表示名を使えます。名簿は全端末共通ですが、仕分けの下書きと選手候補の履歴は端末・ブラウザごとに保存されます。

## English

### Features

- Select multiple practice videos on mobile or desktop and annotate the capture time, training group, distance, repetition and athletes.
- Generate video titles automatically and arrange videos by team posting rules, with manual adjustments available.
- Athlete selection is optional; missing groups are inferred from capture order within the same workout.
- Search the roster by phonetic name and prioritize all athletes confirmed on the same practice date, without a fixed history limit.
- Manage a shared roster in Google Sheets.
- Upload videos to YouTube as unlisted and add them to monthly playlists.

### Posting rules

Title format: `yyyymmdd distance(repetition)athletes`, e.g. `20260305 150①山田佐藤`.

Short-sprint workouts precede long-sprint workouts. Videos are grouped by workout execution order, then by group order and repetition. Group order follows the capture time of each group's first repetition. When group membership changes, the sorter tries to keep related videos consecutive. Review inferred groups before uploading.

Athlete names in titles are ordered by ascending enrollment-year value and then Japanese phonetic order within the same year. Display names provide a fallback when phonetic readings are missing.

### Usage

1. Sign in and select videos.
2. Set the training group, distance, repetition and optional athletes.
3. Navigate to another video or the list to confirm selections. Confirmed athletes from that practice date appear first on subsequent videos.
4. Review the ordered list and upload.

Roster rows use `enrollment year,display name,phonetic name`. Use distinguishable display names for athletes with the same surname. The roster is shared; drafts and candidate history are stored in the current browser.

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
