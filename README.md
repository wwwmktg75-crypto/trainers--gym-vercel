# トレーナーズジム 経営管理ダッシュボード（Vercel + Supabase）

GAS（Google Apps Script）＋スプレッドシートで動いていた「トレーナーズジム 経営管理ダッシュボード」を、**Vercel + Supabase** で動く形に移行したプロジェクトです。

## 機能

- **ログイン** … スタッフマスタのログインID・パスワードで認証
- **ダッシュボード** … 店舗別サマリー（セッション数・売上・報告件数）
- **顧客一覧・顧客詳細** … 顧客登録データの閲覧
- **実績報告** … 報告年月・店舗・セッション本数・出勤回数などを保存
- **実績報告一覧・詳細** … 過去報告の閲覧
- **売上管理** … 店舗別売上サマリー（経営オーナー・FCオーナー向け）

権限（経営オーナー / FCオーナー / スタッフ）に応じて、アクセスできる店舗・メニューが変わります。

---

## セットアップ（やること一覧）

| 順番 | やること |
|------|----------|
| 1 | Supabase でプロジェクトを作成する |
| 2 | 2つの SQL を Supabase の SQL Editor で実行する（テーブル・RLS・店舗マスタ） |
| 3 | 最初のスタッフを Supabase の `staff_master` に登録する |
| 4 | 環境変数を `.env.local` に設定する |
| 5 | `npm install` → `npm run dev` で http://localhost:3000 を開く |

---

## 1. Supabase でプロジェクトを作成

1. [Supabase](https://supabase.com) で **New project** を作成
2. **Project Settings** → **API** で **Project URL** と **anon public** キーを控える

---

## 2. SQL を実行して DB を準備

Supabase の **SQL Editor** で、次の2つを**順に**実行する。

1. **`supabase/migrations/001_initial.sql`** … テーブル作成（店舗・スタッフマスタ・顧客・実績報告・売上顧客など）
2. **`supabase/migrations/002_enable_api_access.sql`** … RLS ポリシーと店舗の初期データ（駒沢大学・高円寺・江古田・曙橋・西荻窪・幡ヶ谷）

---

## 3. 最初のスタッフを登録する

ログインできるように、**スタッフマスタ**に1件以上登録する必要があります。

### パスワードのハッシュを取得

**ハッシュ** ＝ パスワードを不可逆に変換した文字列です。データベースにはパスワードそのものではなく、このハッシュを保存します。

**手順：**

1. **ターミナルを開く**  
   （Cursor や VS Code の「ターミナル」、または Mac の「ターミナル」アプリ）

2. **プロジェクトのフォルダに移動する**
   ```bash
   cd /Users/akiko/Desktop/claudecode/trainers-gym-vercel
   ```
   ※ パスは自分の環境に合わせて変更してください。

3. **次のコマンドを実行する**（`mypassword123` の部分を、自分がログインに使いたいパスワードに置き換える）
   ```bash
   node scripts/hash-password.js mypassword123
   ```

4. **ターミナルに表示された1行をコピーする**  
   例: `xYz4Abc9...` のような長い英数字の文字列です。この文字列を、次の「Supabase でスタッフを1件挿入」の SQL の `'ここにhash-passwordの結果を貼り付け'` のところに貼り付けます。

### Supabase でスタッフを1件挿入

Supabase の **SQL Editor** で次を実行（値を書き換える）：

```sql
INSERT INTO staff_master (email, password_hash, role, store_name, staff_name, belong_stores, work_stores)
VALUES (
  'admin@example.com',           -- ログインID（メールアドレス形式でなくても可）
  'ここにhash-passwordの結果を貼り付け',
  '経営オーナー',                 -- 経営オーナー / FCオーナー / スタッフ
  '',                            -- FCオーナーの場合は店舗名を1つ
  '管理者',
  ARRAY['駒沢大学','高円寺','江古田','曙橋','西荻窪','幡ヶ谷'],  -- 所属店舗（経営オーナーは全店舗）
  ARRAY['駒沢大学','高円寺','江古田','曙橋','西荻窪','幡ヶ谷']   -- 稼働店舗
);
```

- **経営オーナー**: `role = '経営オーナー'`, `store_name = ''`, `belong_stores` に全店舗
- **FCオーナー**: `role = 'FCオーナー'`, `store_name = '高円寺'` など1店舗, `belong_stores = ARRAY['高円寺']`
- **スタッフ**: `role = 'スタッフ'`, `store_name = '高円寺'`, `belong_stores = ARRAY['高円寺']` など

---

## 4. 環境変数を設定

プロジェクトのルートで：

```bash
cp .env.example .env.local
```

`.env.local` を開き、次を設定する。

| 変数名 | 値 |
|--------|-----|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase の Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase の anon public キー |
| `SESSION_SECRET` | 下記「SESSION_SECRET の追加」のとおり |

### SESSION_SECRET の追加

**SESSION_SECRET** は、ログインしたときにブラウザに保存する「セッション」を署名するための秘密の文字列です。推測されにくいランダムな文字列を用意します。

**手順：**

1. **ランダムな文字列を1つ作る**  
   ターミナルで次のどちらかを実行すると、適した文字列が表示されます。
   - **macOS / Linux:**
     ```bash
     openssl rand -base64 32
     ```
   - **Node.js が入っている場合:**
     ```bash
     node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
     ```
   表示された長い文字列（例: `K7x9mP2...`）をコピーする。

2. **`.env.local` に書く**  
   プロジェクトのルートにある `.env.local` を開き、次のように1行追加する（値は手順1でコピーした文字列に置き換える）。
   ```env
   SESSION_SECRET=ここにコピーした文字列を貼り付け
   ```
   例：
   ```env
   SESSION_SECRET=K7x9mP2qR5vN8bL3cF1dH6jW0tY4uZ7aX2eG5sA9iO1mU8nP3qR6=
   ```

3. **Vercel でデプロイする場合**  
   Vercel の **Settings** → **Environment Variables** で、**Key** に `SESSION_SECRET`、**Value** に同じ文字列を入力して保存する。

**注意:** 本番環境では、ローカル用とは別の新しいランダム文字列を用意して設定することを推奨します。

---

## 5. ローカルで実行

```bash
npm install
npm run dev
```

ブラウザで **http://localhost:3000** を開く。未ログインの場合はログイン画面にリダイレクトされるので、手順3で登録した **ログインID** と **パスワード** でログインする。

---

## 6. Vercel にデプロイする場合

1. コードを GitHub に push する
2. [Vercel](https://vercel.com) で **Add New** → **Project** → 対象リポジトリを **Import** → **Deploy**
3. プロジェクトの **Settings** → **Environment Variables** に、`.env.local` と同じ `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SESSION_SECRET` を追加
4. **Deployments** から **Redeploy** して反映

---

## API 一覧（フロントから利用）

| メソッド | パス | 説明 |
|----------|------|------|
| POST | /api/auth/login | ログイン |
| POST | /api/auth/logout | ログアウト |
| GET | /api/auth/session | 現在のセッション取得 |
| GET | /api/stores | 店舗一覧 |
| GET | /api/customers | 顧客一覧 |
| POST | /api/customers | 顧客新規登録 |
| GET | /api/customers/[id] | 顧客1件取得 |
| GET | /api/performance-reports | 実績報告一覧 |
| POST | /api/performance-reports | 実績報告保存 |
| GET | /api/performance-reports/[id] | 実績報告1件＋売上顧客 |
| GET | /api/dashboard/summary | 店舗別サマリー |

---

## GAS 版からのデータ移行について

- 既存のスプレッドシートのデータを Supabase に移す場合は、CSV エクスポート → 変換スクリプトで SQL の INSERT を生成するか、Supabase のインポート機能を利用してください。
- パスワードは GAS 版が平文または MD5 の場合、本アプリでは **SHA-256** を使用しているため、移行後は「パスワードをリセットして `scripts/hash-password.js` で新しいハッシュを取得し、`staff_master` を更新」する必要があります。

---

## GitHub に push する

**trainers-gym-vercel** だけを1つの GitHub リポジトリに上げる手順です。

### 1. GitHub で新しいリポジトリを作る

1. [GitHub](https://github.com) にログインする  
2. 右上の **+** → **New repository**  
3. **Repository name** に `trainers-gym-vercel` など好きな名前を入力  
4. **Public** を選び、**Create repository** をクリック  
5. 「…or push an existing repository from the command line」と出たら、その下の **URL**（例: `https://github.com/あなたのユーザー名/trainers-gym-vercel.git`）を控える  

※ 「Add a README file」にはチェックを入れない。

### 2. ターミナルで push する

**trainers-gym-vercel** フォルダに移動してから、次を順に実行する（`あなたのユーザー名` と `リポジトリ名` は GitHub で作ったものに置き換える）。

```bash
cd /Users/akiko/Desktop/claudecode/trainers-gym-vercel
git init
git add .
git commit -m "Initial commit: TRAINERS GYM Vercel + Supabase"
git branch -M main
git remote add origin https://github.com/あなたのユーザー名/リポジトリ名.git
git push -u origin main
```

- **git push** のときに GitHub のログインを求められたら、ユーザー名とパスワード（または Personal Access Token）を入力する。  
- `.env.local` と `node_modules` は `.gitignore` に入っているので push されません。

---

## 注意事項

- 本番では `SESSION_SECRET` を推測困難な長い文字列に設定してください。
- スタッフマスタのパスワードは SHA-256 で保存しています。さらに強固にする場合は、bcrypt 等への変更を検討してください。
