# Pocket Jiminy — Next.js 移行 構成案

> 対象ブランチ: `feat/nextjs-migration` ／ UI 仕様は [DESIGN.md](../DESIGN.md)

## 1. 技術スタック

| 区分 | 現状 | 移行後 |
|---|---|---|
| フレームワーク | React 19 + Vite + React Router | **Next.js 15（App Router）** + React 19 |
| API | `api/*.js`（Vercel Functions） | `app/api/**/route.js`（Route Handlers） |
| 認証 | Better Auth | Better Auth（`toNextJsHandler` に変更） |
| DB | Turso | Turso（施設マスタなどを追加） |
| AI | Gemini（モデルがファイルごとにバラバラ） | Gemini を `lib/ai/` の1か所に集約し、モデル名は環境変数 `GEMINI_MODEL` |
| 対戦 | PeerJS | PeerJS（クライアント側のみで動くよう `"use client"`） |
| 削除 | Firebase（未使用）、gh-pages、`dist/` | — |
| スタイル | `index.css` 2206行 | CSS Modules ＋ `styles/tokens.css`（DESIGN.md のトークン） |
| 言語 | JavaScript | JavaScript のまま（今回は TS 化しない） |

## 2. フォルダ構成（機能ごと）

```
app/
  layout.jsx              … フォント・トークン・タブバー・PWA manifest
  page.jsx                … ホーム
  (auth)/auth/page.jsx
  roulette/page.jsx
  plan/page.jsx
  todo/page.jsx
  quiz/page.jsx
  stats/page.jsx          … ログイン必須（サーバー側でセッション確認）
  admin/                  … ADMIN_EMAILS のみ
    page.jsx              … 施設・ショー一覧
    facilities/[id]/page.jsx
  api/
    auth/[...all]/route.js
    facilities/route.js           … GET 一覧（公開）/ POST 追加（管理者）
    facilities/[id]/route.js      … PATCH / DELETE（管理者）
    plan/generate/route.js  plan/modify/route.js  plan/history/route.js
    quiz/generate/route.js  quiz/history/route.js  quiz/leaderboard/route.js
    prep/chat/route.js  prep/souvenir/route.js  budget/route.js
    health/route.js
features/                 … 画面の中身（ページは薄く、ここに部品とロジック）
  roulette/  { components/, useRoulette.js }
  plan/      { components/, usePlan.js, planService.js }
  todo/      { components/, BudgetSection/, todoItems.js }
  quiz/      { components/, battle/usePeer.js, questions/ }
  stats/  admin/  home/
components/ui/            … Ticket, StampButton, TabBar, Ribbon, AreaTag など共通部品
lib/
  db.js                   … Turso クライアント
  auth.js  auth-client.js
  admin.js                … isAdmin(session)
  ai/gemini.js            … Gemini 呼び出しの共通化
  validation.js           … 入力チェック（zod）
db/
  schema.sql              … 全テーブル定義
  seed/facilities.json    … 手順③で作る最新データ
  seed.mjs                … 初期データを入れるスクリプト
styles/ tokens.css  globals.css
public/ images/（ユーザーが自分で置く） manifest.webmanifest
```

方針: 1ファイル 400 行以内を目安にする。今の PlanPage / TodoPage / QuizPage は5〜8個の部品に分ける。

## 3. DB 追加テーブル

```sql
CREATE TABLE IF NOT EXISTS facilities (
  id           TEXT PRIMARY KEY,          -- 例: tdl_big_thunder
  name         TEXT NOT NULL,
  park         TEXT NOT NULL CHECK (park IN ('land','sea')),
  area         TEXT NOT NULL,
  category     TEXT NOT NULL CHECK (category IN ('attraction','restaurant','show','greeting')),
  wait_level   TEXT CHECK (wait_level IN ('short','medium','long')),
  status       TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','paused','closed')),
  tags         TEXT,                      -- JSON 配列（例: ["DPA対象","身長制限"]）
  note         TEXT,
  official_copy TEXT,                     -- 公式サイトの紹介文（改変しない）
  source_url   TEXT,                      -- 紹介文・情報の出典ページ
  duration     TEXT,                      -- 所要時間（例: 約6分30秒）
  capacity     INTEGER,                   -- 定員
  dpa          INTEGER NOT NULL DEFAULT 0, -- ディズニー・プレミアアクセス対象
  pause_from   TEXT, pause_to TEXT,       -- 休止期間
  verified_at  TEXT NOT NULL,             -- 情報を確認した日
  updated_at   TEXT NOT NULL,
  updated_by   TEXT
);
CREATE INDEX IF NOT EXISTS idx_facilities_park_cat ON facilities(park, category, status);
```

- クイズ問題とチケット料金も同じ考え方で後から DB 化できるが、今回は **施設（アトラクション・レストラン・ショー・グリーティング）だけを DB 化** し、クイズと準備情報は `features/` 内のデータファイルを最新化する
- 既存テーブル（scores / quiz_history / plan_history / budget_records、Better Auth 用）はそのまま使う

## 4. 管理者・セキュリティ

- `ADMIN_EMAILS`（カンマ区切り）にメールがあるログイン中のユーザーだけ `/admin` と書き込み API を使える。画面とAPIの両方で確認する
- 書き込み API の入力は zod でチェックする。SQL は必ず値を埋め込まない書き方（パラメータ）
- AI を呼ぶ API には、ユーザーごと・IP ごとの簡単な回数制限を付ける

## 5. 移行の手順（② のやること）

1. Next.js を入れ、`app/` を作る。`src/` は移し終えるまで残す
2. API を1本ずつ Route Handler に移し、動作を確認する
3. ページを移す（中身はまだ今の見た目のまま）。`/plan` を追加
4. `facilities` テーブルを作り、今の `facilities.js` を初期データとして投入。ルーレットを API から読むように変更
5. `/admin` を作る
6. Firebase・Vite・`src/`・`dist/`・`api/` を削除し、Vercel のプレビューで確認

## 6. 確認してほしい点

- Vercel の設定で、フレームワークが Vite になっている場合は Next.js に変更が必要（Vercel のダッシュボードで変更、または `vercel.json` を削除して自動判定に任せる）
- 環境変数に `ADMIN_EMAILS` と `GEMINI_MODEL` を追加する必要がある
