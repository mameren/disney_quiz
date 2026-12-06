# Pocket Jiminy — 詳細設計書

> コードベースから起こした実装レベルの設計ドキュメント

---

## 目次

1. [ディレクトリ構造](#1-ディレクトリ構造)
2. [環境変数](#2-環境変数)
3. [依存ライブラリ](#3-依存ライブラリ)
4. [フロントエンド詳細設計](#4-フロントエンド詳細設計)
   - 4.1 [エントリーポイント](#41-エントリーポイント)
   - 4.2 [ルーティング（App.jsx）](#42-ルーティング-appjsx)
   - 4.3 [ヘッダーコンポーネント](#43-ヘッダーコンポーネント)
   - 4.4 [認証ページ（AuthPage）](#44-認証ページ-authpage)
   - 4.5 [ホームページ（HomePage）](#45-ホームページ-homepage)
   - 4.6 [クイズページ（QuizPage）](#46-クイズページ-quizpage)
   - 4.7 [ルーレットページ（RoulettePage）](#47-ルーレットページ-roulettepage)
   - 4.8 [プランページ（PlanPage）](#48-プランページ-planpage)
   - 4.9 [事前準備ページ（TodoPage）](#49-事前準備ページ-todopage)
   - 4.10 [成績ページ（StatsPage）](#410-成績ページ-statspage)
5. [バックエンド API 詳細設計](#5-バックエンド-api-詳細設計)
   - 5.1 [認証 API（Better Auth）](#51-認証-api-better-auth)
   - 5.2 [quiz-history](#52-quiz-history)
   - 5.3 [leaderboard](#53-leaderboard)
   - 5.4 [plan-history](#54-plan-history)
   - 5.5 [generate-plan（AI）](#55-generate-plan-ai)
   - 5.6 [modify-plan（AI）](#56-modify-plan-ai)
   - 5.7 [prep-chat（AI）](#57-prep-chat-ai)
   - 5.8 [souvenir-suggest（AI）](#58-souvenir-suggest-ai)
6. [データベース設計](#6-データベース設計)
   - 6.1 [Turso（LibSQL）テーブル定義](#61-turso-libsql-テーブル定義)
   - 6.2 [LocalStorage スキーマ](#62-localstorage-スキーマ)
   - 6.3 [Better Auth 管理テーブル](#63-better-auth-管理テーブル)
7. [共有ライブラリ / サービス層](#7-共有ライブラリ--サービス層)
8. [データマスタ設計](#8-データマスタ設計)
9. [AI プロンプト設計](#9-ai-プロンプト設計)
10. [認証フロー](#10-認証フロー)
11. [状態管理設計](#11-状態管理設計)
12. [外部サービス連携](#12-外部サービス連携)
13. [エラーハンドリング設計](#13-エラーハンドリング設計)
14. [セキュリティ設計](#14-セキュリティ設計)

---

## 1. ディレクトリ構造

```
01_free/
├── api/                          # Vercel Serverless Functions
│   ├── lib/
│   │   └── turso.js              # 共有 Turso クライアント
│   ├── auth/
│   │   └── [...all].js           # Better Auth ルーティング（全メソッド）
│   ├── quiz-history.js           # クイズ成績 CRUD（GET / POST）
│   ├── leaderboard.js            # スコアランキング（GET / POST）
│   ├── plan-history.js           # プラン履歴 CRUD（GET / POST / DELETE）
│   ├── generate-plan.js          # AI プラン生成（POST）
│   ├── modify-plan.js            # AI プラン修正（POST）
│   ├── prep-chat.js              # AI 事前準備チャット（POST）
│   └── souvenir-suggest.js       # AI お土産提案（POST）
├── src/
│   ├── main.jsx                  # React エントリーポイント
│   ├── App.jsx                   # ルーター定義
│   ├── App.css                   # グローバルスタイル（App レベル）
│   ├── index.css                 # デザインシステム全体（1200+ 行）
│   ├── components/
│   │   └── Header.jsx            # スティッキーヘッダー
│   ├── lib/
│   │   └── auth.js               # Better Auth サーバー設定
│   ├── pages/
│   │   ├── HomePage.jsx          # ランディングページ
│   │   ├── AuthPage.jsx          # ログイン / 新規登録
│   │   ├── QuizPage.jsx          # クイズ（ソロ + オンライン対戦）
│   │   ├── RoulettePage.jsx      # アトラクション/レストランルーレット
│   │   ├── PlanPage.jsx          # AI プラン作成
│   │   ├── TodoPage.jsx          # 事前準備（ToDo / 持ち物 / お土産）
│   │   └── StatsPage.jsx         # クイズ成績 + プラン履歴
│   ├── data/
│   │   ├── facilities.js         # 施設マスタ（TDL / TDS 100+ 件）
│   │   └── todoItems.js          # ToDo マスタ（地域 / パーク / タスク定義）
│   └── services/
│       └── planService.js        # プラン履歴 API 呼び出しラッパー
├── package.json
├── vite.config.js
└── app.md                        # 機能設計書
```

---

## 2. 環境変数

| 変数名 | 用途 | 設定場所 |
|--------|------|----------|
| `TURSO_DATABASE_URL` | Turso データベース接続 URL | Vercel / `.env.local` |
| `TURSO_AUTH_TOKEN` | Turso 認証トークン | Vercel / `.env.local` |
| `GEMINI_API_KEY` | Google Gemini API キー | Vercel / `.env.local` |
| `GOOGLE_CLIENT_ID` | Google OAuth クライアント ID | Vercel / `.env.local` |
| `GOOGLE_CLIENT_SECRET` | Google OAuth クライアントシークレット | Vercel / `.env.local` |
| `BETTER_AUTH_SECRET` | Better Auth セッション署名シークレット | Vercel / `.env.local` |
| `BETTER_AUTH_URL` | Better Auth ベース URL（デフォルト: `http://localhost:5173`） | Vercel |

> ※ フロントエンドからアクセスする変数には `VITE_` プレフィックスが必要（現状なし = 全変数はサーバーサイドのみ）

---

## 3. 依存ライブラリ

### 本番依存（dependencies）

| パッケージ | バージョン | 用途 |
|-----------|-----------|------|
| `react` | 19.2.0 | UI フレームワーク |
| `react-dom` | 19.2.0 | DOM レンダリング |
| `react-router-dom` | 7.13.0 | SPA ルーティング |
| `better-auth` | 1.4.19 | 認証フレームワーク |
| `@libsql/client` | 0.17.0 | Turso / LibSQL クライアント |
| `@libsql/kysely-libsql` | 0.4.1 | Kysely の LibSQL ダイアレクト（Better Auth が必要） |
| `@google/generative-ai` | 0.24.1 | Gemini API SDK |
| `canvas-confetti` | 1.9.4 | クイズ正解時のコンフェッティ演出 |
| `peerjs` | 1.5.5 | P2P クイズ対戦通信 |
| `firebase` | 12.9.0 | （将来拡張用 or ルーム番号管理） |

### 開発依存（devDependencies）

| パッケージ | バージョン | 用途 |
|-----------|-----------|------|
| `vite` | 7.2.4 | ビルドツール |
| `@vitejs/plugin-react` | 5.1.1 | Vite React プラグイン |
| `eslint` | 9.39.1 | 静的解析 |
| `gh-pages` | 6.3.0 | GitHub Pages デプロイ（未使用 / Vercel 優先） |

---

## 4. フロントエンド詳細設計

### 4.1 エントリーポイント

**`src/main.jsx`**

```
ReactDOM.createRoot(document.getElementById('root'))
  └── React.StrictMode
       └── App
```

### 4.2 ルーティング（App.jsx）

**ルート定義**

```jsx
<BrowserRouter>
  <Header />  ← 全ページ共通ヘッダー
  <Routes>
    <Route path="/"         element={<HomePage />} />
    <Route path="/auth"     element={<AuthPage />} />
    <Route path="/quiz"     element={<div className="page-center"><QuizPage /></div>} />
    <Route path="/roulette" element={<div className="page-center"><RoulettePage /></div>} />
    <Route path="/plan"     element={<div className="page-center"><PlanPage /></div>} />
    <Route path="/stats"    element={<div className="page-center"><StatsPage /></div>} />
    <Route path="/todo"     element={<div className="page-center"><TodoPage /></div>} />
  </Routes>
</BrowserRouter>
```

- ルートガード（認証リダイレクト）は各ページコンポーネント内で実装
- `/quiz` · `/roulette` · `/plan` · `/stats` · `/todo` は `page-center` クラスで中央揃えラップ

---

### 4.3 ヘッダーコンポーネント

**ファイル:** `src/components/Header.jsx`

**主な責務**
- セッション状態取得（`useSession()` from Better Auth client）
- ナビゲーションリンク表示（モバイル時はハンバーガーメニュー）
- ログインユーザー名表示 + ログアウトボタン

**ナビゲーション構成**

| リンク | パス | 表示条件 |
|--------|------|----------|
| ✨ Pocket Jiminy（ロゴ） | `/` | 常時 |
| 事前準備 | `/todo` | 常時 |
| ルーレット | `/roulette` | 常時 |
| クイズ | `/quiz` | 常時 |
| 成績 | `/stats` | ログイン時のみ |
| ログアウト | — | ログイン時のみ |
| ログイン | `/auth` | 未ログイン時のみ |

---

### 4.4 認証ページ（AuthPage）

**ファイル:** `src/pages/AuthPage.jsx`

**フロー**

```
マウント時
  ├── セッション検出済み → navigate('/')
  └── 未認証 → 認証フォーム表示

タブ切替: ログイン / 新規登録
  ├── Google OAuth ボタン → signIn.social({ provider: 'google' })
  ├── メールログイン → signIn.email({ email, password })
  └── 新規登録 → signUp.email({ email, password, name })

「ゲストとして続ける」→ navigate('/')
```

**UI デザイン:** ダークグラデーション背景 + グラスモーフィズムカード

---

### 4.5 ホームページ（HomePage）

**ファイル:** `src/pages/HomePage.jsx`

**セクション構成**
1. ヒーローセクション（タイトル + CTA: クイズをはじめる / プランを作る）
2. 統計バー（11 パーク / AI プラン生成 / 300+ クイズ問題）
3. 機能フィーチャーグリッド（事前準備 / ルーレット / クイズ）
4. 3ステップ使い方ガイド
5. CTA バナー（ログイン時: ようこそ `{name}` さん / 未ログイン時: アカウント作成促進）

---

### 4.6 クイズページ（QuizPage）

**ファイル:** `src/pages/QuizPage.jsx`

**状態マシン**

```
[設定画面]
  → ソロ開始 → [クイズ中]
                ├── 正解 → canvas-confetti 演出
                ├── 全問終了 → [結果画面]
                │             ├── ログインユーザー → POST /api/quiz-history
                │             │                  → POST /api/leaderboard
                │             └── もう一度 / トップへ
                └── 次の問題へ
  → オンライン対戦
      ├── ホスト → PeerJS 接続待ち → ルーム番号生成 → 対戦中 → 結果
      └── ゲスト → ルーム番号入力 → PeerJS 接続 → 対戦中 → 結果
  → AI クイズ生成
      → POST /api/generate-quiz（TDR ニュース取得 → Gemini 生成）
      → 生成クイズでソロプレイ
```

**クイズ設定パラメータ**

| パラメータ | 型 | 選択肢 |
|-----------|-----|--------|
| `genre` | string | `tokyo_resort` / `movies` / `world_parks` / `walt_disney` / `all` |
| `difficulty` | number | `1`（かんたん） / `2`（ふつう） / `3`（むずかしい） |
| `count` | number | `5` / `10` / `15` / `20` |
| `mode` | string | `choice`（4択） / `minnaya`（文字入力） |

**PeerJS オンライン対戦プロトコル**

```
ホスト → ゲスト: { type: 'question', data: questionObject }
ゲスト → ホスト: { type: 'answer', data: { correct: boolean, score: number } }
ホスト → ゲスト: { type: 'score_update', data: { host: n, guest: n } }
ホスト → ゲスト: { type: 'game_end', data: { winner: 'host' | 'guest' | 'draw' } }
```

---

### 4.7 ルーレットページ（RoulettePage）

**ファイル:** `src/pages/RoulettePage.jsx`

**フィルタリングロジック**

```
facilities.js の全施設
  → park フィルター（land / sea / both）
  → type フィルター（attraction / restaurant / both）
  → area フィルター（複数選択 AND 条件）
  → waitTime フィルター（short / medium / long）
  → priceRange フィルター（restaurant のみ）
  → prioritySeating フィルター（restaurant のみ）
  → ランダム1件選択
  → スピンアニメーション（CSS animation: spin-blur）
  → 結果表示
```

**State 設計**

```javascript
{
  park: 'both',            // 'land' | 'sea' | 'both'
  type: 'both',            // 'attraction' | 'restaurant' | 'both'
  selectedAreas: [],       // string[]
  waitTime: [],            // ('short' | 'medium' | 'long')[]
  priceRange: [],          // string[]
  prioritySeatingOnly: false,
  result: null,            // facility object | null
  spinning: false,
}
```

---

### 4.8 プランページ（PlanPage）

**ファイル:** `src/pages/PlanPage.jsx`

**5ステップ入力フォーム**

```
Step 1: groupType（solo / couple / friends / family_kids / family_adults）
Step 2: park + groupSize（small=1-2人 / medium=3-5人 / large=6人以上）
Step 3: purpose（attractions / gourmet / shows / relaxed / balanced）
Step 4: pace（active / normal / slow）
Step 5: duration（half / full）+ selectedShows（パーク別ショー選択）
  → 「プランを作る」ボタン → POST /api/generate-plan
```

**対応パーク**

```javascript
const PARK_NAMES = {
  land:      '東京ディズニーランド（TDL）',
  sea:       '東京ディズニーシー（TDS）',
  wdw_mk:    'ウォルト・ディズニー・ワールド マジック・キングダム',
  wdw_epcot: 'ウォルト・ディズニー・ワールド エプコット',
  wdw_hs:    'ウォルト・ディズニー・ワールド ハリウッド・スタジオ',
  wdw_ak:    'ウォルト・ディズニー・ワールド アニマル・キングダム',
}
```

**生成後の操作**

- 手動編集：時間変更 / 削除 / アイテム並び替え
- AI 修正：自然言語でリクエスト → POST /api/modify-plan
- 保存：ログインユーザーのみ → `planService.savePlanHistory()`
- シェア：プランテキストをクリップボードコピー or SNS シェア

**State 設計**

```javascript
{
  step: 1,            // 1〜5
  inputs: {
    groupType: '',
    park: '',
    groupSize: 'small',
    purpose: '',
    pace: '',
    duration: '',
    selectedShows: [],
  },
  plan: null,         // { schedule: [], tips: [], info: '' }
  loading: false,
  editMode: false,
  modifyRequest: '',
}
```

---

### 4.9 事前準備ページ（TodoPage）

**ファイル:** `src/pages/TodoPage.jsx`

**タブ構成**

```
[ToDoリスト] [持ち物リスト] [お土産リスト]
```

**① ToDoリスト**

設定フォーム → todoItems.js からフィルタリングしてタスク生成

```javascript
// LocalStorage キー生成
const storageKey = `todo_${region}_${park}_${tripType}_${visitDate}`;
// カスタムタスク
const customKey  = `${storageKey}_custom`;
// 非表示タスク
const hiddenKey  = `${storageKey}_hidden`;
```

期限カラーコード:
- 🔴 赤：期限切れ（today > deadline）
- 🟡 黄：当日
- 🟠 橙：7日以内
- 🔵 青：30日以内
- ⚪ 灰：30日超

**② 持ち物リスト**

```javascript
// LocalStorage キー
const PACKING_KEY = 'packing_list_v2';
```

デフォルト 20 件（カテゴリ: チケット・予約 / 服装・小物 / 健康・衛生 / 電子機器 / お金・支払い / その他）

**③ お土産リスト**

```javascript
// LocalStorage キー
const SOUVENIR_KEY = 'souvenir_list_v1';
```

アイテム構造: `{ id, name, forWhom, budget, purchased }`

AI 提案フロー:
```
入力（forWhom + budget）→ POST /api/souvenir-suggest
  → suggestions[] → 「＋ 追加」→ リストに追記
```

**🦗 AI チャットポップアップ（全タブ共通）**

```javascript
// チャット履歴
messages: [{ role: 'user' | 'assistant', content: string }]

// コンテキスト（API に渡す）
context: { park, region, tripType, visitDate }

// API コール
POST /api/prep-chat
  body: { messages, context }
  response: { reply: string }
```

---

### 4.10 成績ページ（StatsPage）

**ファイル:** `src/pages/StatsPage.jsx`

**認証ガード**

```javascript
useEffect(() => {
  if (!session?.user) navigate('/auth');
}, [session]);
```

**データ取得**

```javascript
// クイズ成績
GET /api/quiz-history?userId=${userId}
  → [{ genre, plays, total_correct, total_questions }]

// プラン履歴
planService.getPlanHistory(userId)
  → [{ id, park, group_type, group_size, purpose, pace, duration, slots_json, created_at }]
```

**クイズ成績 UI**

- 総合正答率 = `SUM(total_correct) / SUM(total_questions) * 100`
- ジャンル別棒グラフ（CSS width % で表現）

**プラン履歴 UI**

- アコーディオン形式で `slots_json` をパースして時系列表示
- 削除ボタン → `planService.deletePlanHistory(id, userId)` → 一覧更新

---

## 5. バックエンド API 詳細設計

全 API は Vercel Serverless Functions（ESModule 形式）。
DB 接続は `api/lib/turso.js` の共有クライアントを利用。

### 5.1 認証 API（Better Auth）

**ファイル:** `api/auth/[...all].js`

Better Auth のハンドラーをそのまま export。内部で以下を処理:

| エンドポイント | メソッド | 説明 |
|---------------|---------|------|
| `/api/auth/sign-in/email` | POST | メールログイン |
| `/api/auth/sign-up/email` | POST | メール新規登録 |
| `/api/auth/sign-in/social` | POST | Google OAuth 開始 |
| `/api/auth/callback/google` | GET | Google OAuth コールバック |
| `/api/auth/sign-out` | POST | ログアウト |
| `/api/auth/session` | GET | セッション取得 |

**Better Auth 設定（`src/lib/auth.js`）**

```javascript
betterAuth({
  database: new LibsqlDialect({ client: tursoClient }),  // Kysely 経由
  emailAndPassword: { enabled: true },
  socialProviders: {
    google: {
      clientId:     process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    },
  },
  secret:    process.env.BETTER_AUTH_SECRET,
  baseURL:   process.env.BETTER_AUTH_URL || 'http://localhost:5173',
  trustedOrigins: [
    'https://disneyinfoquiz.vercel.app',
    'http://localhost:5173',
    'http://localhost:3000',
  ],
})
```

---

### 5.2 quiz-history

**ファイル:** `api/quiz-history.js`

#### POST `/api/quiz-history`

クイズ結果を保存する。

**リクエスト Body**

```json
{
  "userId":     "string（必須）",
  "genre":      "string（必須）",
  "difficulty": "number（必須）",
  "correct":    "number（必須）",
  "total":      "number（必須）"
}
```

**レスポンス（200）**

```json
{ "success": true }
```

**エラー（400）**

```json
{ "error": "Missing required fields" }
```

#### GET `/api/quiz-history?userId={userId}`

ジャンル別集計を返す。

**レスポンス（200）**

```json
[
  {
    "genre":           "tokyo_resort",
    "plays":           10,
    "total_correct":   72,
    "total_questions": 100
  }
]
```

---

### 5.3 leaderboard

**ファイル:** `api/leaderboard.js`

#### GET `/api/leaderboard?limit={n}`

上位スコア一覧を返す（デフォルト limit=10）。

**レスポンス（200）**

```json
[
  { "id": 1, "name": "ユーザー名", "score": 95, "created_at": "2026-03-29 12:00:00" }
]
```

#### POST `/api/leaderboard`

スコアを登録する。

**リクエスト Body**

```json
{ "name": "string（必須）", "score": "number（必須）" }
```

**レスポンス（200）**

```json
{ "success": true }
```

---

### 5.4 plan-history

**ファイル:** `api/plan-history.js`

#### POST `/api/plan-history`

プランを保存する。

**リクエスト Body**

```json
{
  "userId":    "string（必須）",
  "park":      "string（必須）",
  "groupType": "string",
  "groupSize": "string",
  "purpose":   "string",
  "pace":      "string",
  "duration":  "string",
  "slots":     "array（必須）"
}
```

**レスポンス（200）**

```json
{ "success": true, "id": 42 }
```

#### GET `/api/plan-history?userId={userId}&limit={n}`

プラン一覧を返す（デフォルト limit=20、降順）。

**レスポンス（200）**

```json
[
  {
    "id":         1,
    "park":       "land",
    "group_type": "couple",
    "group_size": "small",
    "purpose":    "attractions",
    "pace":       "normal",
    "duration":   "full",
    "slots_json": "[{...}]",
    "created_at": "2026-03-29 12:00:00"
  }
]
```

#### DELETE `/api/plan-history?id={id}&userId={userId}`

特定プランを削除（user_id で所有者確認）。

**レスポンス（200）**

```json
{ "success": true }
```

---

### 5.5 generate-plan（AI）

**ファイル:** `api/generate-plan.js`

#### POST `/api/generate-plan`

Gemini 2.5 Flash + Google Search ツールでプランを生成。

**リクエスト Body**

```json
{
  "park":          "land",
  "groupType":     "couple",
  "groupSize":     "small",
  "purpose":       "attractions",
  "pace":          "normal",
  "duration":      "full",
  "selectedShows": [{ "name": "ショー名" }]
}
```

**レスポンス（200）**

```json
{
  "plan": {
    "schedule": [
      { "time": "08:00", "type": "section",    "label": "🌅 開園〜11:00", "sublabel": "朝イチ勝負！" },
      { "time": "09:00", "type": "attraction", "name": "アトラクション名", "location": "ワールドバザール", "wait": "60〜90分", "tip": "..." },
      { "time": "12:00", "type": "restaurant", "name": "レストラン名",     "location": "エリア名",         "priceRange": "1,500円〜" },
      { "time": "15:00", "type": "show",       "name": "ショー名",         "location": "会場名",           "duration": "30分" }
    ],
    "tips": [
      { "icon": "📱", "text": "アドバイス" }
    ],
    "info": "最新情報サマリー"
  }
}
```

**AI モデル:** `gemini-2.5-flash`（Google Search ツール付き）

---

### 5.6 modify-plan（AI）

**ファイル:** `api/modify-plan.js`

#### POST `/api/modify-plan`

既存プランを自然言語リクエストで修正する。

**リクエスト Body**

```json
{
  "plan":    { "schedule": [...], "tips": [...] },
  "request": "午後をもっとゆっくりにして",
  "context": { "park": "東京ディズニーランド" }
}
```

**レスポンス（200）**

```json
{
  "plan": {
    "schedule": [...],
    "tips": [...],
    "info": "修正内容サマリー"
  }
}
```

**AI モデル:** `gemini-2.5-flash`（Google Search ツール付き）

---

### 5.7 prep-chat（AI）

**ファイル:** `api/prep-chat.js`

#### POST `/api/prep-chat`

マルチターン対話形式の事前準備アシスタント。

**リクエスト Body**

```json
{
  "messages": [
    { "role": "user",      "content": "チケットはいつ買えばいい？" },
    { "role": "assistant", "content": "..." }
  ],
  "context": {
    "park":      "land",
    "region":    "kansai",
    "tripType":  "couple",
    "visitDate": "2026-04-15"
  }
}
```

**レスポンス（200）**

```json
{ "reply": "ジミニーからの回答テキスト" }
```

**AI モデル:** `gemini-2.5-flash`

**システムプロンプト**

```
あなたはディズニーパーク旅行の専門アシスタント「ジミニー」です。
ユーザーのディズニー旅行の事前準備（ToDo・持ち物・お土産）をサポートします。
回答は簡潔でフレンドリーに、絵文字を適度に使って日本語で答えてください。
現在のユーザー設定: パーク={park}, 地域={region}, 旅行タイプ={tripType}, 訪問日={visitDate}
```

---

### 5.8 souvenir-suggest（AI）

**ファイル:** `api/souvenir-suggest.js`

#### POST `/api/souvenir-suggest`

パーク・予算・相手に合ったお土産を提案する。

**リクエスト Body**

```json
{
  "park":    "land",
  "budget":  "3000円",
  "forWhom": "友人"
}
```

**レスポンス（200）**

```json
{
  "suggestions": [
    {
      "name":       "ミッキーまんじゅう",
      "reason":     "定番で喜ばれる人気商品",
      "priceRange": "800〜1200円"
    }
  ]
}
```

**AI モデル:** `gemini-3-flash-preview`（※ 安定版モデル ID 要確認）

---

## 6. データベース設計

### 6.1 Turso（LibSQL）テーブル定義

#### scores（リーダーボード）

```sql
CREATE TABLE IF NOT EXISTS scores (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT    NOT NULL,
  score      INTEGER NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

インデックス: `score DESC`（SELECT 時に ORDER BY）

#### quiz_history（クイズ成績）

```sql
CREATE TABLE IF NOT EXISTS quiz_history (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    TEXT    NOT NULL,
  genre      TEXT    NOT NULL,
  difficulty INTEGER NOT NULL,  -- 1=かんたん, 2=ふつう, 3=むずかしい
  correct    INTEGER NOT NULL,
  total      INTEGER NOT NULL,
  played_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

クエリパターン:
```sql
-- ジャンル別集計
SELECT genre, COUNT(*) as plays, SUM(correct) as total_correct, SUM(total) as total_questions
FROM quiz_history
WHERE user_id = ?
GROUP BY genre
ORDER BY plays DESC;
```

#### plan_history（プラン履歴）

```sql
CREATE TABLE IF NOT EXISTS plan_history (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id     TEXT    NOT NULL,
  park        TEXT    NOT NULL,
  group_type  TEXT,
  group_size  TEXT,
  purpose     TEXT,
  pace        TEXT,
  duration    TEXT,
  slots_json  TEXT    NOT NULL,  -- JSON 文字列
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

`slots_json` スキーマ（配列）:
```json
[
  { "time": "09:00", "type": "section",    "label": "...", "sublabel": "..." },
  { "time": "09:30", "type": "attraction", "name": "...", "location": "...", "wait": "...", "tip": "..." },
  { "time": "12:00", "type": "restaurant", "name": "...", "location": "...", "priceRange": "..." },
  { "time": "15:00", "type": "show",       "name": "...", "location": "...", "duration": "..." }
]
```

### 6.2 LocalStorage スキーマ

| キー | 型 | 説明 |
|------|----|------|
| `todo_{region}_{park}_{tripType}_{visitDate}` | `Record<taskId, boolean>` | タスク完了状態 |
| `todo_{...}_custom` | `TodoItem[]` | カスタム追加タスク |
| `todo_{...}_hidden` | `string[]` | 非表示タスク ID 配列 |
| `packing_list_v2` | `PackingItem[]` | 持ち物リスト |
| `souvenir_list_v1` | `SouvenirItem[]` | お土産リスト |

**PackingItem 型**

```typescript
{
  id:       string,
  label:    string,
  category: string,
  checked:  boolean,
  custom?:  boolean,
}
```

**SouvenirItem 型**

```typescript
{
  id:        string,
  name:      string,
  forWhom:   string,
  budget:    string,
  purchased: boolean,
}
```

### 6.3 Better Auth 管理テーブル

Better Auth が自動マイグレーションで作成:

| テーブル | 主な内容 |
|---------|---------|
| `user` | id, name, email, emailVerified, image, createdAt |
| `session` | id, userId, token, expiresAt, createdAt |
| `account` | id, userId, providerId, accountId（OAuth アカウント紐付け） |
| `verification` | id, identifier, value, expiresAt（メール確認） |

---

## 7. 共有ライブラリ / サービス層

### api/lib/turso.js

```javascript
import { createClient } from '@libsql/client';

export const turso = createClient({
  url:       process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});
```

全 API ルートからインポートして使用。接続プールは LibSQL クライアント内部で管理。

### src/services/planService.js

フロントエンドから `plan-history` API を呼び出すラッパー。

| 関数 | HTTP | エンドポイント |
|------|------|--------------|
| `savePlanHistory(userId, inputs, slots)` | POST | `/api/plan-history` |
| `getPlanHistory(userId, limit=20)` | GET | `/api/plan-history?userId=...` |
| `deletePlanHistory(id, userId)` | DELETE | `/api/plan-history?id=...&userId=...` |

エラーハンドリング: `res.ok` チェックのみ、失敗時は `Error` をスロー。

---

## 8. データマスタ設計

### src/data/facilities.js

| フィールド | 型 | 必須 | 説明 |
|-----------|-----|:----:|------|
| `id` | string | ✓ | 施設 ID（スラッグ形式） |
| `name` | string | ✓ | 施設名（日本語） |
| `park` | `'land' \| 'sea'` | ✓ | パーク区分 |
| `area` | string | ✓ | エリア名 |
| `type` | `'attraction' \| 'restaurant'` | ✓ | 施設種別 |
| `waitTime` | `'short' \| 'medium' \| 'long'` | ✓ | 待ち時間目安 |
| `priceRange` | `'budget' \| 'moderate' \| 'premium'` | — | 価格帯（restaurant のみ） |
| `prioritySeating` | boolean | — | PS 対応（restaurant のみ） |

収録数: 東京ランド 40+ 件、東京シー 30+ 件、レストラン計 40+ 件

### src/data/todoItems.js

**REGIONS（10件）**

```javascript
{ id: 'kanto_close', label: '千葉・東京・神奈川・埼玉', icon: '🗼' }
// ... 他9地域
```

**PARKS（11件）**

```javascript
{ id: 'land', label: 'ディズニーランド', group: '東京ディズニーリゾート' }
// ... 他10パーク（海外含む）
```

**TODO_ITEMS のフィールド**

| フィールド | 型 | 説明 |
|-----------|-----|------|
| `id` | string | タスク ID |
| `category` | string | `ticket` / `reservation` / `transport` / `accommodation` / `travel` / `app` / `payment` / `dayof` / `packing` |
| `title` | string | タスク名 |
| `detail` | string | 詳細説明 |
| `daysBeforeVisit` | number \| null | 完了期限（null = 早め） |
| `parks` | string[] \| null | 対象パーク ID（null = 全パーク） |
| `regions` | string[] \| null | 対象地域 ID（null = 全地域） |
| `tripTypes` | string[] \| null | 対象旅行タイプ（null = 全タイプ） |
| `priority` | `'high' \| 'normal'` | 優先度 |

---

## 9. AI プロンプト設計

### generate-plan プロンプト構造

```
役割: ディズニーパーク旅行の専門プランナー
ツール: Google Search（最新イベント・混雑情報取得）

入力:
  - パーク名（日本語フル表記）
  - グループタイプ・人数規模
  - 目的・ペース・滞在時間
  - 希望ショー/パレード（オプション）

出力: JSON 形式のみ（コードブロック禁止）
  {
    "schedule": [section, attraction, restaurant, show, ...],
    "tips":     [{ icon, text }],
    "info":     "最新情報サマリー"
  }

制約:
  - 実在する施設名のみ
  - 時系列順
  - ゆっくりペース時は詰め込みすぎない
  - セクション区切りを時間帯ごとに必ず挿入
  - tips は 3〜5 件
```

### modify-plan プロンプト構造

```
役割: ディズニーパーク旅行の専門プランナー
ツール: Google Search

入力:
  - 現在のプラン（テキスト形式にシリアライズ）
  - 修正依頼（自然言語）

出力: generate-plan と同じ JSON 形式
```

### prep-chat プロンプト構造

```
システム: ジミニーキャラクター設定 + ユーザーコンテキスト（パーク・地域・旅行タイプ・訪問日）
初期アシスタント応答: 「はじめまして！ジミニーです🦗 ...」
会話履歴: 全メッセージを Gemini Chat の history として渡す
送信: 最後のユーザーメッセージを chat.sendMessage() で送信
```

### souvenir-suggest プロンプト構造

```
入力: パーク名 + 予算 + 贈る相手
出力: JSON 配列（3〜5件）
  [{ name, reason（30文字以内）, priceRange }]
```

---

## 10. 認証フロー

```
[クライアント]                    [サーバー]                      [Turso DB]
     │                               │                               │
     │── Google OAuth ボタン ──────►│                               │
     │                               │── Google OAuth リダイレクト ─►│
     │◄───────────────── コールバック ─┤                               │
     │                               │── user レコード作成/更新 ─────►│
     │◄────── セッション Cookie ───── │◄──────────────────────────────│
     │                               │                               │
     │── メールログイン ─────────────►│                               │
     │                               │── user 照合 ──────────────────►│
     │◄────── セッション Cookie ───── │◄──────────────────────────────│
     │                               │                               │
     │── useSession() ──────────────►│── GET /api/auth/session ──────►│
     │◄────── { user, session } ─────│◄──────────────────────────────│
```

セッションは Cookie（HTTP Only）で管理。フロントエンドは `useSession()` フックで取得。

---

## 11. 状態管理設計

グローバルステート管理ライブラリは**使用しない**。各ページでローカル `useState` / `useEffect` を使用。

| データ | 管理方法 | 場所 |
|--------|---------|------|
| 認証セッション | Better Auth `useSession()` | Header + 各ページ |
| クイズ状態 | `useState` | QuizPage |
| ルーレット状態 | `useState` | RoulettePage |
| プラン入力 / 生成結果 | `useState` | PlanPage |
| ToDo / 持ち物 / お土産 | `useState` + `localStorage` | TodoPage |
| クイズ成績 / プラン履歴 | `useState` + API fetch | StatsPage |

---

## 12. 外部サービス連携

| サービス | 用途 | SDK / 方法 |
|---------|------|-----------|
| Google Gemini | プラン生成・チャット・お土産提案 | `@google/generative-ai` |
| Turso（LibSQL） | データ永続化 | `@libsql/client` |
| Better Auth | 認証 | `better-auth` |
| Google OAuth | ソーシャルログイン | Better Auth 経由 |
| PeerJS | クイズ P2P 対戦 | `peerjs` |
| Vercel | ホスティング + Serverless Functions | Vercel CLI / GitHub 連携 |

---

## 13. エラーハンドリング設計

### API 共通レスポンス

| ステータス | 意味 | 返却形式 |
|-----------|------|---------|
| 200 | 成功 | `{ success: true }` or データ |
| 400 | バリデーションエラー | `{ error: "説明" }` |
| 405 | メソッド不一致 | `{ error: "Method Not Allowed" }` |
| 500 | サーバーエラー | `{ error: "説明", details: "..." }` |

### AI API のレスポンス処理

```javascript
// Markdown コードフェンスの除去
text = text.replace(/^```(?:json)?\n?/i, '').replace(/\n?```$/i, '').trim();

// JSON 抽出（前後に説明文が混入した場合）
const jsonMatch = text.match(/\{[\s\S]*\}/);  // オブジェクト用
const jsonMatch = text.match(/\[[\s\S]*\]/);  // 配列用
```

### フロントエンドエラー処理

- API 失敗時: `try/catch` で catch → ユーザー向けエラーメッセージ表示
- 認証リダイレクト: `useEffect` で `session` 監視 → 未認証なら `/auth` へ `navigate()`

---

## 14. セキュリティ設計

| 項目 | 対策 |
|------|------|
| SQL インジェクション | `@libsql/client` のパラメータバインド（`args: [...]`）を全 SQL で使用 |
| CSRF | Better Auth セッション + Cookie の SameSite 設定 |
| 認証バイパス | plan-history DELETE は `WHERE id=? AND user_id=?` で所有者確認 |
| CORS | Better Auth の `trustedOrigins` で許可オリジンを明示指定 |
| API キー漏洩 | 全シークレットは環境変数（フロントエンドへの公開なし） |
| セッション改ざん | `BETTER_AUTH_SECRET` で署名 |

---

---

## 15. 予算管理機能

### 15.1 概要

プランページの結果画面に統合された折りたたみ式予算管理セクション。
事前計画（予定額）と当日実績の両方を記録し、グループ割り勘計算・AI アドバイスをサポートする。
認証ユーザーは履歴を Turso DB に保存、非認証ユーザーは LocalStorage のみ。

---

### 15.2 UI 設計

**配置:** `AIPlanResult` / `PlanResultScreen` 両方のプランカード直下に配置

**モード切替**

| モード | 内容 |
|--------|------|
| 事前計画 | 訪問前に各カテゴリの予定額・カテゴリ上限を設定 |
| 実績記録 | 当日に実際の支出を入力・超過アラートを表示 |

**カテゴリ一覧**

| ID | ラベル | アイコン |
|----|--------|---------|
| `ticket` | 入園チケット | 🎫 |
| `food` | 食費 | 🍔 |
| `goods` | グッズ | 🧸 |
| `photo` | フォト・体験 | 📸 |
| `transport` | ホテル・交通 | 🚂 |

**State 設計（BudgetSection コンポーネント）**

```javascript
// src/pages/PlanPage.jsx – BudgetSection
{
  open:           boolean,          // セクション開閉
  mode:           'planning' | 'actual',
  totalBudget:    string,           // 総予算（円）文字列
  groupCount:     number,           // 人数（groupSize から初期値算出）
  cats: {
    ticket:    { limit: string, planned: string, actual: string },
    food:      { limit: string, planned: string, actual: string },
    goods:     { limit: string, planned: string, actual: string },
    photo:     { limit: string, planned: string, actual: string },
    transport: { limit: string, planned: string, actual: string },
  },
  adviceLoading:  boolean,
  advice:         string | null,    // AI アドバイス
  dbSaved:        boolean,          // DB 保存済みフラグ
}
```

**算出値**

| 値 | 計算式 |
|----|--------|
| 総使用額 | `Σ cats[id][mode === 'actual' ? 'actual' : 'planned']` |
| 残予算 | `totalBudget − 総使用額` |
| 1人当たり | `ceil(totalBudget / groupCount)` |
| 超過カテゴリ | `actual > limit` のカテゴリ |

**LocalStorage キー（常時 auto-save）**

```
budget_{park}
```

スキーマ:
```json
{
  "totalBudget": "30000",
  "groupCount":  3,
  "mode":        "planning",
  "cats":        { "ticket": { "limit": "10000", "planned": "9500", "actual": "" }, ... }
}
```

---

### 15.3 バックエンド API

#### 15.3.1 `api/budget.js`

**POST `/api/budget`** — 予算レコードを保存（認証ユーザーのみ）

リクエスト Body:
```json
{
  "userId":      "string（必須）",
  "park":        "string（必須）",
  "visitDate":   "string（任意）",
  "groupCount":  3,
  "totalBudget": 30000,
  "categories":  { "ticket": { "limit": 10000, "planned": 9500, "actual": 9500 }, ... }
}
```

レスポンス (200):
```json
{ "success": true, "id": 42 }
```

**GET `/api/budget?userId={userId}&limit={n}`** — 予算履歴一覧（降順、デフォルト limit=20）

レスポンス (200):
```json
[
  {
    "id": 1, "park": "land", "visit_date": null,
    "group_count": 3, "total_budget": 30000,
    "categories_json": "{...}", "created_at": "2026-04-10 12:00:00"
  }
]
```

**DELETE `/api/budget?id={id}&userId={userId}`** — 予算レコード削除

レスポンス (200):
```json
{ "success": true }
```

---

#### 15.3.2 `api/budget-advice.js`

AI によるアドバイス生成。

**POST `/api/budget-advice`**

リクエスト Body:
```json
{
  "type":          "menu | summary",
  "park":          "land",
  "foodBudget":    5000,
  "foodRemaining": 2000,
  "totalBudget":   30000,
  "totalSpent":    18000,
  "categories":    { ... }
}
```

レスポンス (200):
```json
{ "advice": "AIからのアドバイステキスト（〜200字）" }
```

| type | プロンプト内容 |
|------|--------------|
| `menu` | 食費残額内で楽しめるレストラン・メニューを 3〜5 件提案 |
| `summary` | 訪問後の支出を振り返るサマリー + 次回へのアドバイス |

**AI モデル:** `gemini-2.5-flash`

---

### 15.4 データベース設計

#### `budget_records` テーブル

```sql
CREATE TABLE IF NOT EXISTS budget_records (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id         TEXT    NOT NULL,
  park            TEXT    NOT NULL,
  visit_date      TEXT,
  group_count     INTEGER DEFAULT 1,
  total_budget    INTEGER NOT NULL,
  categories_json TEXT    NOT NULL,
  created_at      DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

`categories_json` スキーマ（各値は数値として保存）:
```json
{
  "ticket":    { "limit": 10000, "planned": 9500,  "actual": 9500 },
  "food":      { "limit": 5000,  "planned": 4000,  "actual": 3800 },
  "goods":     { "limit": 5000,  "planned": 3000,  "actual": 5200 },
  "photo":     { "limit": 3000,  "planned": 2000,  "actual": 1500 },
  "transport": { "limit": 7000,  "planned": 7000,  "actual": 6800 }
}
```

---

### 15.5 サービス層

**`src/services/budgetService.js`**

| 関数 | HTTP | エンドポイント |
|------|------|--------------|
| `saveBudgetRecord(userId, data)` | POST | `/api/budget` |
| `getBudgetHistory(userId, limit)` | GET | `/api/budget?userId=...` |
| `deleteBudgetRecord(id, userId)` | DELETE | `/api/budget?id=...&userId=...` |

---

### 15.6 AI プロンプト設計

**menu モード**

```
入力: パーク名（日本語） + 食費予算 + 残り予算
プロンプト:
  {parkName} に行きます。食費予算は {foodBudget}円で、残り {foodRemaining}円あります。
  この予算内で楽しめるレストランやフードメニューをフレンドリーな日本語で3〜5件提案してください。
  具体的な価格帯や特徴も含めて200文字以内で。
出力: フレンドリーなアドバイス文（200字以内）
```

**summary モード**

```
入力: 総予算 + 実績合計 + カテゴリ別実績
プロンプト:
  ディズニーパーク訪問の支出サマリー：
  総予算 {totalBudget}円 / 実績合計 {totalSpent}円
  カテゴリ別: 入園{ticket}円、食費{food}円、グッズ{goods}円、フォト{photo}円、交通{transport}円
  この支出を振り返り、良かった点・次回へのアドバイスをフレンドリーな日本語で200文字以内で。
出力: 振り返りサマリー（200字以内）
```

---

### 15.7 機能マトリクス追記

| 機能 | 認証必須 | AI 使用 | DB 保存 | LocalStorage |
|------|:--------:|:-------:|:-------:|:------------:|
| 予算管理（計画・記録） | — | ○（提案・サマリー） | ○（認証時） | ○（常時） |

---

*詳細設計書作成日: 2026-03-29*
*対象コミット: `2a9a1d6`（最新時点）*
*予算管理機能追記日: 2026-04-05*
