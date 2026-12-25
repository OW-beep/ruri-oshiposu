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

## 楽天アフィリエイト（検索ワード方式）
商品ごとにリンクを作る必要はありません。表示中のグループに合わせて
「楽天で『○○ グッズ』を探す」リンクが自動生成されます（キーワードは
`assets/data.js` の `RAKUTEN_KEYWORDS` で編集可能）。

有効化は1か所だけ：`assets/data.js` 冒頭の
`const RAKUTEN_AFFILIATE_ID = "";` の `""` の中に楽天アフィリエイトIDを貼る。
IDは、楽天アフィリエイト管理画面で発行したリンクURL
`https://hb.afl.rakuten.co.jp/hgc/【ここがID】/?pc=...` の【ここがID】部分。
空のあいだは通常の楽天検索リンクとして動作します。

## Amazonアソシエイト（検索ワード方式）
楽天と同じキーワードで「Amazonで『○○ グッズ』を探す」リンクも自動生成されます。
トラッキングIDは `assets/data.js` 冒頭の `AMAZON_ASSOCIATE_TAG` で変更可能
（現在 `oshiposu-22`）。空にすると通常のAmazon検索リンクになります。

## プレースホルダ
- X開設時期・投稿数は未確認のため「不明」表示。確認できたら data.js に追加。
- 超特急・原因は自分にある。の一部メンバーの個人Xハンドルは未確認（不明表示）。

## 投稿本文について
記録カードの本文（text）は調査レポート記載のまま転記しています。「…」はレポート時点の省略表記です。
一部の投稿URLは正確さが未確認で元投稿にたどり着けない場合があります。全文補完は正確なURLが取れ次第の保留事項です。
写真は元投稿リンク先でご覧ください。メンバー写真はWikimedia Commonsのフリー素材のみ（作者・ライセンス表記付き）。
ゆかり情報（出身地・メンバーカラー等）はWikipedia・公式プロフィール由来。=LOVE・≠MEは公式メンバーカラーがないためペンライトカラーを明記しています。
