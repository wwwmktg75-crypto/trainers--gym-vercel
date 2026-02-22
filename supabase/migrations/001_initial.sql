-- トレーナーズジム 経営管理ダッシュボード（Vercel + Supabase）初期スキーマ
-- GAS版のスプレッドシート構成を PostgreSQL に移行

-- 店舗マスタ（固定）
CREATE TABLE IF NOT EXISTS stores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  code TEXT NOT NULL,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- スタッフマスタ（ログインID・パスワード・権限・所属店舗・稼働店舗）
CREATE TABLE IF NOT EXISTS staff_master (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'スタッフ',  -- 経営オーナー / FCオーナー / スタッフ
  store_name TEXT,
  staff_name TEXT NOT NULL,
  belong_stores TEXT[] DEFAULT '{}',
  work_stores TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_staff_master_email ON staff_master(email);

-- コースマスタ
CREATE TABLE IF NOT EXISTS course_master (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 顧客登録（顧客マスタ）
CREATE TABLE IF NOT EXISTS customers (
  id TEXT PRIMARY KEY,
  store TEXT NOT NULL,
  staff_person TEXT,
  status TEXT,
  date TEXT,
  name TEXT NOT NULL,
  gender TEXT,
  age TEXT,
  birthday TEXT,
  address TEXT,
  family TEXT,
  purpose TEXT,
  source TEXT,
  posting_date TEXT,
  inquiry_datetime TEXT,
  area TEXT,
  envelope TEXT,
  decision TEXT,
  staff TEXT,
  course TEXT,
  payment_status TEXT,
  supplement TEXT,
  sales TEXT,
  unit_price TEXT,
  registered_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_customers_store ON customers(store);
CREATE INDEX IF NOT EXISTS idx_customers_staff ON customers(staff);
CREATE INDEX IF NOT EXISTS idx_customers_registered_at ON customers(registered_at);

-- 顧客継続履歴
CREATE TABLE IF NOT EXISTS customer_continue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id TEXT NOT NULL,
  customer_name TEXT,
  update_date TEXT,
  staff TEXT,
  course TEXT,
  payment_status TEXT,
  supplement TEXT,
  sales TEXT,
  unit_price TEXT,
  registered_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_customer_continue_customer_id ON customer_continue(customer_id);

-- 実績報告
CREATE TABLE IF NOT EXISTS performance_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  year_month TEXT NOT NULL,
  staff_name TEXT NOT NULL,
  store_name TEXT NOT NULL,
  session_count INTEGER DEFAULT 0,
  attendance_count INTEGER DEFAULT 0,
  end_next_month_count INTEGER DEFAULT 0,
  current_customer_count INTEGER DEFAULT 0,
  desired_customer_count INTEGER DEFAULT 0,
  sales_customer_count INTEGER DEFAULT 0,
  report_datetime TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_performance_reports_year_month ON performance_reports(year_month);
CREATE INDEX IF NOT EXISTS idx_performance_reports_staff_name ON performance_reports(staff_name);
CREATE INDEX IF NOT EXISTS idx_performance_reports_store_name ON performance_reports(store_name);

-- 売上顧客
CREATE TABLE IF NOT EXISTS sales_customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id UUID REFERENCES performance_reports(id) ON DELETE CASCADE,
  year_month TEXT NOT NULL,
  staff_name TEXT NOT NULL,
  customer_name TEXT,
  type TEXT,
  store_name TEXT,
  report_datetime TIMESTAMPTZ,
  amount NUMERIC(12, 0) DEFAULT 0,
  course TEXT,
  payment_status TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_sales_customers_report_id ON sales_customers(report_id);
CREATE INDEX IF NOT EXISTS idx_sales_customers_year_month ON sales_customers(year_month);

-- SNS投稿
CREATE TABLE IF NOT EXISTS sns_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id UUID REFERENCES performance_reports(id) ON DELETE CASCADE,
  year_month TEXT,
  staff_name TEXT,
  type TEXT,
  url TEXT,
  memo TEXT,
  image_url TEXT,
  registered_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_sns_posts_report_id ON sns_posts(report_id);

-- 報告データシート履歴（店舗別・月別集計キャッシュ用。API で実績報告＋売上顧客から算出しても可）
CREATE TABLE IF NOT EXISTS report_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  year_month TEXT NOT NULL,
  store_name TEXT NOT NULL,
  sales_total NUMERIC(12, 0) DEFAULT 0,
  session_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(year_month, store_name)
);

CREATE INDEX IF NOT EXISTS idx_report_history_year_month ON report_history(year_month);
CREATE INDEX IF NOT EXISTS idx_report_history_store_name ON report_history(store_name);
