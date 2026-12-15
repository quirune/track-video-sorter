# 練習動画アップローダー

陸上部向けの動画整理・投稿ツール。スマホ・PCのブラウザから撮影動画を選び、ブロック・距離・本数・選手を設定し、投稿ルール順でYouTubeへ限定公開投稿する。

## 運用・引き継ぎ

- 静的HTML/CSS/JavaScript + Cloudflare Worker。node 22以上で `node scripts/build.mjs`、`node test-sort.js`、`node test-worker.mjs`。
- 既存Workerの環境変数・秘密（値はGitHubに置かない）: APP_USER, APP_PASSWORD, SESSION_SECRET, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN, SPREADSHEET_ID。
- 既存のGoogleスプレッドシートに新しい `MembersV2` シートを作成して名簿保存。旧Membersは書き換えない。名簿の入力は 入学年,表示名,ふりがな。UploadLogに投稿記録を追記。
- 動画は8MiBずつ転送、順次アップロード。YouTubeは限定公開。月ごとのプレイリストは YYYY.M。表示順が新しい順であることをYouTube Studioで確認する。画面の下から順にアップロードして表示順を維持する。
- 本番前: ログインAPIのCloudflareレート制限、Google OAuthの有効性、選手名簿、動画1本による投稿・プレイリスト・ログ確認、スマホ動作確認。秘密は変更しない。録画データや選手名簿はリポジトリに置かない。
- Cloudflareにて既存Workerの秘密・バインディングを保持し、まず新バージョンをアップロード（本番に配信しない）。Version URLで認証と名簿を試し、テスト動画の投稿は部の了承を得て行う。確認後に本番へ配信し、問題時は元のバージョンにロールバック。
- `wrangler versions upload` は既存の資産構成を変える可能性があるため、既存設定の保持・確認後に使用。GitHub の main ブランチに対して Workers Builds の自動公開を設定。Wrangler のカスタムビルドでテストを実行し、成功時にデプロイする。プレビューの自動ビルドは無効。
- 名簿の更新は版の確認で古い内容の上書きを防ぐが、Google Sheets上の完全な同時書き込みは厳密な排他制御ではない。管理者が順に編集すること。送信中はタブを閉じない。中断再開は現在の画面を保持して利用する。

旧静的アセットが残っているCloudflareの候補版では、バージョンURLの末尾に /v2/ を付けて新UIを確認する。本番は wrangler.jsonc の assets.run_worker_first を true に設定し、ルートで新UIを配信する。

MembersV2 が未作成の場合は認証後に旧 Members の入学年・名前を読み込み、ふりがな空欄で表示する。共通名簿に保存すると MembersV2 に移行し、旧表は変更しない。ふりがな未入力の同学年選手は表示名順で暫定ソートする。

入学年は数値の昇順（0、1等の例外も含む）。未入力・非数値は末尾。

選手候補は最近選んだ6人までを優先、選択中の選手と名簿先頭を含め通常12人まで。検索は全員が対象。
