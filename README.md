# 練習動画アップローダー | Track Video Uploader

陸上競技部の練習動画を、投稿ルールに沿って整理し、YouTubeへまとめて投稿するWebアプリです。

A browser-based tool for organizing track and field practice videos according to team posting rules and uploading them to YouTube.

**[アプリを開く / Open the app](https://track-video-sorter.track-video-sorter.workers.dev/)** — 部員用ログインが必要です / Team login required.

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

Cloudflare Workers Builds deploys the `main` branch automatically after the configured build and tests pass. Preview builds are disabled. / mainへの更新はテスト成功後に自動公開されます。プレビュービルドは無効です。

### Operations / 運用

- Keep credentials and OAuth tokens in Cloudflare Worker secrets, never in GitHub. / 秘密情報・選手名簿・動画はリポジトリに保存しない。
- Required secrets: `APP_USER`, `APP_PASSWORD`, `SESSION_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN`, `SPREADSHEET_ID`.
- Shared roster: `MembersV2`; legacy `Members` is imported only when necessary, without changes to the original sheet. Upload records: `UploadLog`. / 名簿の同時編集は避けること。
- Uploads use 8 MiB chunks and run sequentially. Monthly playlists use `YYYY.M`. Confirm newest-first playlist ordering in YouTube Studio. / 送信中はタブを閉じず、中断時は画面内の再開を使う。
- Before a release, verify login, roster access, upload and playlist placement on a test video with team approval, and mobile usability. Roll back in Cloudflare if needed. / 本番の実投稿テストは部の了承のもとで行い、必要に応じてロールバックする。
