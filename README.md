# Pocket Jiminy

ディズニーパーク旅行のおともアプリ（事前準備・1日プラン・ルーレット・クイズ）。
Next.js 15（App Router）+ React 19 + Better Auth + Turso + Gemini。構成は [docs/architecture.md](docs/architecture.md)。

## セットアップ

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
npm run lint
```

## 環境変数（`.env` / Vercel）

| 変数 | 用途 |
|---|---|
| `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` | Turso DB |
| `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` | Better Auth（ローカルは `http://localhost:3000`） |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google ログイン |
| `GEMINI_API_KEY` | Gemini |
| `GEMINI_MODEL` | 任意。既定 `gemini-2.5-flash` |
| `ADMIN_EMAILS` | `/admin` と施設の書き込みAPIを使えるメール（カンマ区切り） |

## DB

- テーブル定義: `db/schema.sql`（Better Auth 用は `better-auth-schema.sql`）
- 施設マスタの初期データ投入（upsert）: `npm run seed`（`node --env-file=.env db/seed.mjs`。`db/seed/facilities.json` を投入）

## フォルダ

- `app/` … ルーティングと Route Handlers（`app/api/**/route.js`）
- `features/<機能>/` … 各画面の中身
- `components/` … 共通部品、`lib/` … DB・認証・AI・管理者判定・入力チェック
- `db/` … スキーマと初期データ、`styles/globals.css` … 全体CSS
