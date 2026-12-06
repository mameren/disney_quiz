# Design System: Pocket Jiminy
**Source:** テキスト要件（パークのチケット／ガイドマップ風・スマホ優先）

> AIコーディングエージェントが Pocket Jiminy と一貫したUIを生成するためのデザインシステム仕様書。
> getdesign.md / awesome-design-md 準拠の9セクション構成。実装時は `@DESIGN.md` で参照すること。

---

## 1. Visual Theme & Atmosphere

**「ポケットに入れた、パークの入場券とガイドマップ」**

- 背景は生成りの紙（クリーム色）。白いカードではなく **紙片・チケット・スタンプ台紙** が重なる構成にする
- 主役は **太く丸い見出し文字** と **エリアカラー**。写真がなくても色と文字だけで「パークに来た」気分を作る
- 形状はチケット（両端の半円の切り欠き＋ミシン目）、丸スタンプ、リボン見出し、ガイドマップの番号ピン
- 口調はジミニー・クリケットが話しかける語り口。「AIが生成しました」ではなく「ジミニーからの提案だよ」
- グラデーションは使わない。立体感は **ベタ塗りのずらし影（オフセットシャドウ）** と紙のノイズテクスチャで出す
- 気分を上げるのは「ルーレットが止まる → スタンプがドンと押される」などの **ごほうびの演出**

**業界ポジション**: 東京ディズニーリゾートへ行く個人・友人グループ向けの非公式ファンアプリ（個人利用）

---

## 2. Color Palette & Roles

### Primary Brand

| 名前 | HEX | Role |
|---|---|---|
| Ticket Red | `#D7263D` | 主要ボタン、選択中タブ、スタンプのインク |
| Midnight Navy | `#1B2A4A` | 見出し文字、アイコンの線、オフセット影 |
| Castle Gold | `#F2B134` | ハイライト、星、正解・達成の表示 |

### Surface & Neutrals

| 名前 | HEX | Role |
|---|---|---|
| Paper | `#FBF4E4` | ページ背景（紙のノイズを薄く重ねる） |
| Ticket Stock | `#FFFDF7` | チケット・カードの面 |
| Kraft | `#E9DCC0` | 区切り線、ミシン目、入力欄の枠 |
| Faded Ink | `#B9AC92` | 無効状態、プレースホルダー |

### Text

| 名前 | HEX | Role |
|---|---|---|
| Ink | `#1B2A4A` | 本文・見出し（Midnight Navy と共通） |
| Ink Soft | `#5A6478` | 補足、キャプション |
| On Red | `#FFFDF7` | 赤やネイビーの上に載る文字 |

### Area Colors（エリアごとの色。テーマパーク名ごとに固定）

| エリア | HEX | 用途 |
|---|---|---|
| Land（ディズニーランド） | `#D7263D` | パークのバッジ、ルーレットの盤面 |
| Sea（ディズニーシー） | `#1F6FB2` | パークのバッジ、ルーレットの盤面 |
| Adventure / Western 系 | `#C8692C` | エリアのタグ |
| Fantasy 系 | `#8E5BB5` | エリアのタグ |
| Tomorrow / Port Discovery 系 | `#2A9D8F` | エリアのタグ |
| Toon / Fantasy Springs 系 | `#E86FA1` | エリアのタグ |
| World Bazaar / Mediterranean 系 | `#4E8F4A` | エリアのタグ |

### Semantic

| 名前 | HEX | Role |
|---|---|---|
| Success | `#2E8B57` | 正解、保存完了 |
| Warning | `#F2B134` | 休止中、要確認 |
| Danger | `#B3261E` | エラー、営業終了 |

---

## 3. Typography Rules

### Font Family

```css
/* 見出し・数字（太く丸い） */
font-family: "Mochiy Pop One", "Zen Maru Gothic", sans-serif;

/* 本文 */
font-family: "Zen Maru Gothic", "Hiragino Maru Gothic ProN", sans-serif;

/* 英字ラベル（チケット刻印風） */
font-family: "Bowlby One SC", "Mochiy Pop One", sans-serif;
```

- **Mochiy Pop One** … ページ見出し、ルーレットの結果、スコア
- **Zen Maru Gothic** … 本文、ボタン、フォーム（weight 500 / 700 / 900）
- **Bowlby One SC** … 「ADMIT ONE」「NO. 0042」など英字の刻印ラベルだけ。和文に使わない

### Hierarchy

| Role | Size | Weight | Line Height | Letter Spacing |
|---|---|---|---|---|
| Display（結果発表） | 40px | 400 (Mochiy) | 1.15 | 0.02em |
| H1 ページ見出し | 28px | 400 (Mochiy) | 1.25 | 0.02em |
| H2 セクション | 20px | 900 | 1.35 | 0.04em |
| Body | 16px | 500 | 1.7 | 0.02em |
| Caption | 13px | 700 | 1.5 | 0.04em |
| Stamp Label | 12px | 400 (Bowlby) | 1 | 0.16em, 大文字 |

### Principles

- 見出しは短く、「！」で締めてよい。本文は最低16px（パーク内の屋外で読むため）
- 数字（待ち時間・点数・予算）は Mochiy Pop One で大きく見せる
- 斜体・細字（weight 300 以下）は使わない

---

## 4. Component Stylings

### Buttons

- **Primary**: Ticket Red の面、On Red の文字、角丸 999px、`box-shadow: 0 4px 0 #1B2A4A`。押下で `translateY(4px)` して影が消える（ボタンが沈む）
- **Secondary**: Ticket Stock の面、2px の Midnight Navy の枠、同じずらし影
- **Ghost**: 枠なし、Ink の文字に下線（波線）
- 最小の高さ 48px。アイコンだけのボタンは 48×48px

### Cards → Tickets

- 標準のカードは **チケット形**。左右の中央に半径 12px の半円の切り欠き（`mask` で抜く）、中央付近に Kraft 色の点線ミシン目
- 面は Ticket Stock、2px の Midnight Navy の枠、`box-shadow: 4px 4px 0 #1B2A4A`
- 左上にエリアカラーの帯、または英字の刻印ラベル（例: `ADMIT ONE`）
- リストは均一なグリッドにせず、少し傾けた付箋や重なりで変化をつける（傾きは ±1.5° まで）

### Inputs

- Ticket Stock の面、2px の Kraft の枠、角丸 14px。フォーカス時は枠が Midnight Navy になり、4px の Castle Gold の外周リング
- ラベルは入力欄の上に Caption サイズで置く

### Navigation

- **下部タブバー**（スマホ）: 高さ 64px＋セーフエリア。タブはホーム／ルーレット／プラン／準備／クイズの5つ。選択中のタブは丸スタンプ（Ticket Red の円＋白アイコン）が「ポン」と押される
- 上部は小さなヘッダー（ロゴとアカウント）だけ。PC 幅（1024px 以上）では上部に横並びのナビゲーションへ切り替える

### Image / Iconography

- アイコンは **線の太さ 2.5px、端が丸い** オリジナル SVG（Lucide 系をベースに太らせる）。絵文字はアイコン代わりに使わない
- 公式の画像はリポジトリに含めない。ユーザーが `public/images/` に置いたものを `next/image` で表示し、ない場合はエリアカラーの面と施設名の頭文字で代替表示する
- 装飾用のモチーフ: 星、花火の円、気球、旗の連なり、地図の番号ピン（すべて自作 SVG）

### Microinteractions

| 場面 | 演出 |
|---|---|
| ルーレット停止 | 減速しながら止まる → 結果チケットが下からスライドして現れる → 「当選」スタンプが押される（scale 1.6→1 + 少し回転） |
| クイズ正解 | Castle Gold の星が弾ける＋紙吹雪（canvas-confetti、色はパレットの色だけ） |
| ToDo チェック | チェック欄にスタンプが押される |
| プラン完成 | チケットの半券が「ぴりっ」と切り取られる |
| ページ遷移 | 紙が少し持ち上がるだけ（opacity + translateY 8px、200ms） |

- アニメーションは `transform` と `opacity` だけで作る。`prefers-reduced-motion` の時はスタンプと紙吹雪を止め、フェードだけにする

---

## 5. Layout Principles

- 余白の単位は 4px。使う値は 4 / 8 / 12 / 16 / 24 / 32 / 48
- スマホの左右の余白は 16px。中身の最大幅は 560px（PC でも中央にスマホ幅の台紙を置く「ガイドマップ」レイアウト。PC では台紙の外側に紙の背景が広がる）
- セクションの間は 32px。セクション見出しはリボン形（左右の端を切り欠いたベタ塗り）
- 1画面に主役は1つ（結果チケット・次にやること）。均一に並べず、主役を大きく、他は小さく

---

## 6. Depth & Elevation

### Shadow Scale（ぼかさないずらし影だけ）

| Level | 値 | 用途 |
|---|---|---|
| 0 | none | 背景の紙 |
| 1 | `2px 2px 0 #1B2A4A` | タグ、小さなボタン |
| 2 | `4px 4px 0 #1B2A4A` | チケット、カード |
| 3 | `6px 6px 0 #1B2A4A` | モーダル、結果チケット |

### Border Radius Scale

| 名前 | 値 | 用途 |
|---|---|---|
| sm | 8px | タグ |
| md | 14px | 入力欄、小カード |
| lg | 20px | チケット |
| pill | 999px | ボタン、スタンプ |

**方針**: ぼかした影や半透明のガラス表現は使わない。重なりは紙を重ねたように見せる。

---

## 7. Do's and Don'ts

### Do

- 紙・チケット・スタンプ・地図の比喩で画面を作る
- パーク（Land / Sea）とエリアは必ず決められた色で示す
- 文言はジミニーの語りで、短く、わくわくする言い方にする（例: 「今日の運命の1つは…これだ！」）
- 施設が休止中・終了の時は Warning / Danger のスタンプで明示する
- 屋外・片手で使う前提で、文字は大きく、押せる場所は 48px 以上

### Don't

- 紫〜青のグラデーション、ぼかした光の玉（blob）、ガラス風の半透明カードを使わない
- 絵文字をアイコンや見出しの飾りとして並べない（✨🎢🍿 など）
- 「AI」「生成」「LLM」「Gemini」という言葉を画面に出さない（例外: 管理画面）
- キラキラした汎用ローディング表示を出さない。待ち時間は「ジミニーが地図を広げています…」と紙をめくる動き
- 公式のロゴ・キャラクター画像をリポジトリに入れない（ユーザーが自分で配置する）
- 白背景＋灰色の文字＋ドロップシャドウのありきたりなカードにしない

---

## 8. Responsive Behavior

| Breakpoint | 幅 | 振る舞い |
|---|---|---|
| Mobile（基準） | 〜639px | 下部タブバー、1カラム |
| Tablet | 640〜1023px | 下部タブバーのまま、中身は 560px の台紙を中央に |
| Desktop | 1024px〜 | 上部ナビゲーションに切り替え、台紙の左右に装飾（地図・旗） |

- タップできる場所は最小 48×48px、隣との間は 8px 以上
- 下部タブバーとフッター要素は `env(safe-area-inset-bottom)` を足す
- PWA: `manifest.webmanifest`（theme_color `#D7263D`、background_color `#FBF4E4`、display `standalone`）

---

## 9. Agent Prompt Guide

### Quick Reference

```css
:root {
  --color-red: #D7263D;     --color-navy: #1B2A4A;   --color-gold: #F2B134;
  --color-paper: #FBF4E4;   --color-ticket: #FFFDF7; --color-kraft: #E9DCC0;
  --color-land: #D7263D;    --color-sea: #1F6FB2;
  --shadow-1: 2px 2px 0 var(--color-navy);
  --shadow-2: 4px 4px 0 var(--color-navy);
  --shadow-3: 6px 6px 0 var(--color-navy);
  --radius-md: 14px; --radius-lg: 20px; --radius-pill: 999px;
  --font-display: "Mochiy Pop One", "Zen Maru Gothic", sans-serif;
  --font-body: "Zen Maru Gothic", sans-serif;
  --font-stamp: "Bowlby One SC", sans-serif;
}
```

### Component Prompts 例

- 「ルーレットの結果を、DESIGN.md のチケット形カードで作って。左上に `ADMIT ONE`、施設名は Display、エリアのタグを付け、表示時に当選スタンプが押される演出を入れて」
- 「下部タブバーを作って。5タブ、選択中は赤い丸スタンプが押される。セーフエリアに対応」
- 「ToDo リストの行を作って。チェックするとスタンプが押され、文字に手書き風の取り消し線が入る」

### Iteration Guide

1. まず色・文字・影のトークンだけで組む（画像なしで成立するか確認）
2. チケットの切り欠き・ミシン目・リボンなどの形を足す
3. 最後に演出を足し、`prefers-reduced-motion` で止まるか確認する
4. 「Don't」の項目に当てはまっていないか確認する

---

**Source**: テキスト要件（ユーザーとの聞き取り, 2026-12時点）
