# るりの推しポス！

私の好きなアイドルのX投稿を追えるように作りました。
=LOVE・≠ME・≒JOY・M!LK・超特急・原因は自分にある。のメンバー個人Xと公式情報を記録する非公式アーカイブ。

## 構成（ビルド不要・静的サイト）
- `index.html` — トップページ
- `assets/data.js` — グループ／メンバー／記録データ（ここを編集して更新）
- `assets/app.js` — 検索・フィルタ・グラフ
- `assets/style.css`
- `robots.txt` / `sitemap.xml` / `vercel.json`

## Vercelデプロイ
このフォルダをそのままVercelプロジェクトとしてインポート（Framework Preset: Other、Build Command: なし）。

## 更新のしかた
`assets/data.js` の `RECORDS` に `{date, group, member, cat, title, summary, url, source}` を追加するだけ。
投稿本文は転載せず、要約＋元リンクで記録すること。

## プレースホルダ
- アフィリエイト枠（PR表記）のリンク先は `#`。提携後に差し替え。
- X開設時期・投稿数は未確認のため「不明」表示。確認できたら data.js に追加。
- 超特急・原因は自分にある。の一部メンバーの個人Xハンドルは未確認（不明表示）。
