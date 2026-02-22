-- API から anon / service_role でアクセス可能にする（認証は Next.js API でセッション管理）
ALTER TABLE stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff_master ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_master ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_continue ENABLE ROW LEVEL SECURITY;
ALTER TABLE performance_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales_customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE sns_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE report_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all for anon" ON stores FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for anon" ON staff_master FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for anon" ON course_master FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for anon" ON customers FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for anon" ON customer_continue FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for anon" ON performance_reports FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for anon" ON sales_customers FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for anon" ON sns_posts FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for anon" ON report_history FOR ALL TO anon USING (true) WITH CHECK (true);

-- 店舗の初期データ（GAS の店舗並び: 駒沢大学・高円寺・江古田・曙橋・西荻窪・幡ヶ谷）
INSERT INTO stores (name, code, sort_order) VALUES
  ('駒沢大学', 'KMZ', 1),
  ('高円寺', 'KG', 2),
  ('江古田', 'ECD', 3),
  ('曙橋', 'AB', 4),
  ('西荻窪', 'NG', 5),
  ('幡ヶ谷', 'HTY', 6)
ON CONFLICT (name) DO NOTHING;
