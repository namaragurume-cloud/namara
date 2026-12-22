# SAPPORO LOCAL EATS（サッポロローカルイーツ）

**Eat Local. Enjoy Together. ／ 地元のおいしいを、みんなで楽しもう。**

海外からの旅行者が、札幌の地元の飲食店を「グループの人数」から探せる多言語グルメ検索サービスのプレビュー版です。

- 運営：株式会社NorthPleasure ／ コンテンツパートナー：なまらグルメ
- このディレクトリは独立した Next.js アプリです（リポジトリ直下の MIRATSUMU サイトとは別にビルド・デプロイします）。

> **プレビュー版の注意**：掲載している店舗・口コミ・発信者のおすすめはすべて架空のデモデータです（画面上に「デモ」と表示）。実在店舗の座席数・評価・予約URLなどは推測で作成していません。

## 技術構成

| 項目 | 内容 |
| --- | --- |
| フレームワーク | Next.js 16（App Router / Turbopack）, React 19, TypeScript |
| スタイル | Tailwind CSS 4（shadcn/ui の考え方に沿った自前の UI 部品）, Lucide アイコン |
| 多言語 | next-intl（ja / en / ko / zh-TW / zh-CN、URL に言語を含む） |
| 地図 | Leaflet + OpenStreetMap |
| データ | `src/data/*.ts` のサンプルデータ。Supabase（PostgreSQL）のスキーマは `supabase/migrations/` |
| フォーム | `/api/inquiries` → Resend（メール）または Supabase に保存 |
| デプロイ | Vercel |

## セットアップ

```bash
cd sapporo-local-eats
npm install
cp .env.example .env.local   # 必要な値だけ設定（未設定でも動作します）
npm run dev                  # http://localhost:3000
```

### コマンド

| コマンド | 内容 |
| --- | --- |
| `npm run dev` | 開発サーバー |
| `npm run lint` | ESLint |
| `npm run typecheck` | ルート型生成 + TypeScript |
| `npm test` | 検索ロジック・多言語フォールバック・翻訳キー・デモデータの検査（Node の test runner） |
| `npm run build` / `npm start` | 本番ビルド / 起動 |

## 環境変数

すべて任意です。未設定の機能はローカルデータで動作し、画面上で「未接続」を明示します。
同じ Vercel チームの MIRATSUMU サイトの設定（メール送信先など）を誤って読み込まないよう、変数名には `SLE_` を付けています。

| 変数 | 用途 | 未設定の場合 |
| --- | --- | --- |
| `NEXT_PUBLIC_SLE_SITE_URL` | canonical・hreflang・sitemap・QRコードのURL | Vercel の URL / localhost |
| `NEXT_PUBLIC_SLE_ALLOW_INDEXING` | `true` で検索エンジンに公開 | noindex（robots.txt で全体を拒否） |
| `NEXT_PUBLIC_SLE_MAP_TILE_URL` / `NEXT_PUBLIC_SLE_MAP_ATTRIBUTION` | 地図タイルの差し替え | OpenStreetMap 標準タイル |
| `NEXT_PUBLIC_SLE_SUPABASE_URL` / `NEXT_PUBLIC_SLE_SUPABASE_ANON_KEY` | Supabase | サンプルデータで表示 |
| `SLE_SUPABASE_SERVICE_ROLE_KEY` | サーバーからの書き込み（口コミ・通報・問い合わせ・計測） | 口コミ等はこのブラウザのデモ管理画面にのみ保存 |
| `SLE_RESEND_API_KEY` / `SLE_MAIL_FROM` / `SLE_MAIL_TO` | フォームのメール通知 | 「送信先が未設定」と表示し、送信完了を装わない |
| `SLE_ADMIN_BASIC_AUTH_USER` / `SLE_ADMIN_BASIC_AUTH_PASSWORD` | `/admin` の Basic 認証 | 認証なし（デモ管理画面は実データを扱わない） |

秘密情報（service role キー・API キー・パスワード）は `NEXT_PUBLIC_` を付けず、Vercel の Environment Variables にのみ設定してください。ソースコードやこのリポジトリには含めません。

## ページ一覧

公開サイト（すべて `/{ja|en|ko|zh-TW|zh-CN}/...`）

| パス | 内容 |
| --- | --- |
| `/` | トップ（人数を中心にした検索、人数別の入口、ジャンル、エリア、発信者のおすすめ、特集） |
| `/search` | 検索結果（リスト／地図、絞り込み・並び替え、0件時の条件緩和の提案） |
| `/restaurants/[slug]` | 店舗詳細（グループ対応、予約導線、メニュー、旅行者向け情報、口コミ、地図、近くのお店） |
| `/areas`, `/areas/[slug]` | エリア一覧・詳細 |
| `/cuisines`, `/cuisines/[slug]` | 料理ジャンル一覧・詳細 |
| `/features`, `/features/[slug]` | 特集一覧・詳細 |
| `/creators`, `/creators/[slug]` | グルメ発信者一覧・詳細 |
| `/favorites` | お気に入り（ログイン不要・LocalStorage、URLで共有可） |
| `/about` | サービス紹介（自治体・観光関係者向けの説明、事業計画上の目標、QRコード） |
| `/for-partners` | ホテル・観光事業者向け（URL/QR 共有、問い合わせ） |
| `/for-restaurants` | 飲食店向け（掲載のメリット、掲載希望フォーム） |
| `/faq`, `/contact`, `/company`, `/privacy`, `/terms` | FAQ・お問い合わせ・運営会社・規約類 |

管理画面（デモ）：`/admin`（ダッシュボード）, `/admin/restaurants`（一覧・新規・編集）, `/admin/areas`, `/admin/cuisines`, `/admin/creators`, `/admin/articles`, `/admin/translations`, `/admin/reviews`, `/admin/inquiries`, `/admin/analytics`

API：`POST /api/inquiries`, `POST /api/reviews`, `POST /api/reviews/report`, `POST /api/events`（送信先未設定時は 503 `{configured:false}` を返し、成功を装わない）

## デモデータ

- 店舗 18 件（`src/data/restaurants.ts`）：すべて架空。住所は「デモ用の架空住所」、電話番号なし、予約導線はクリックすると「デモのため実際の予約ページはありません」と案内します。
- 口コミ 32 件（承認待ち・非表示の例を含む）、特集 5 件、デモ発信者 2 名とおすすめ 5 件（動画は「掲載許諾待ち」表示）。
- なまらグルメ（コンテンツパートナー）は実在のアカウントとして紹介のみ掲載し、おすすめ店舗は登録していません。
- 写真の代わりにオリジナルの SVG イラストを使用しています。写真は利用許諾を確認したもののみ `MediaImage.src` に設定してください。

## 管理画面について

- `/admin` は公開サイトとは別のレイアウトで、検索エンジンに登録されません。
- 現在はデモ専用です。編集内容はブラウザの localStorage にのみ保存され、公開サイトの実データ・データベースには反映されません（口コミの承認だけは、同じブラウザで公開ページの表示に反映して流れを確認できます）。
- 本番データを扱う前に、Supabase Auth によるログインと `admin_users` テーブルによる権限管理を接続してください（`supabase/migrations/0001_init.sql` に RLS ポリシーを用意済み）。それまでは `SLE_ADMIN_BASIC_AUTH_*` で保護してください。

## Vercel へのデプロイ

1. Vercel で本リポジトリを Import し、**Root Directory を `sapporo-local-eats`** に設定（Framework: Next.js）。
2. Environment Variables に必要な値を設定（少なくとも `NEXT_PUBLIC_SLE_SITE_URL` と `SLE_ADMIN_BASIC_AUTH_*`）。
3. Deploy。プレビュー中は `NEXT_PUBLIC_SLE_ALLOW_INDEXING` を設定しない（noindex のまま）。

Supabase を使う場合は `supabase/migrations/0001_init.sql` を SQL Editor で実行し、データを投入してから `src/lib/data.ts` の取得元を Supabase に切り替えます。

## 正式公開までに必要な作業

- 実在店舗の情報収集と確認（店舗の承諾、確認日・出典の記録、写真の利用許諾）
- `src/lib/data.ts` の取得元を Supabase に切り替え、管理画面を Supabase Auth + DB 書き込みに接続
- 翻訳のネイティブチェック（管理画面の翻訳管理で「未確認」を解消）
- メール送信（Resend のドメイン認証）と送信先の設定
- 運営会社の所在地・代表者、プライバシーポリシー・利用規約の法務確認と多言語化
- 発信者の掲載承諾、動画の利用許諾、PR 表記の運用ルール
- 地図タイルの利用条件の確認（アクセスが多い場合は有償タイルへ）
- 独自ドメイン設定後に `NEXT_PUBLIC_SLE_ALLOW_INDEXING=true`
