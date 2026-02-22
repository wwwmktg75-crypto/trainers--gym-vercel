'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';

interface Report {
  id: string;
  year_month: string;
  staff_name: string;
  store_name: string;
  session_count: number;
  attendance_count: number;
  report_datetime: string;
}

interface SalesCustomer {
  customer_name: string;
  type: string;
  amount: number;
  course: string;
}

export default function ReportDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [report, setReport] = useState<Report | null>(null);
  const [salesCustomers, setSalesCustomers] = useState<SalesCustomer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const s = await fetch('/api/auth/session');
        const d = await s.json();
        if (!d.user) {
          window.location.href = '/login';
          return;
        }
        const r = await fetch(`/api/performance-reports/${id}`);
        if (r.ok) {
          const data = await r.json();
          setReport(data.report ?? null);
          setSalesCustomers(data.salesCustomers ?? []);
        }
      } catch {
        window.location.href = '/login';
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading) return <div className="container" style={{ padding: '2rem', textAlign: 'center' }}>読み込み中…</div>;
  if (!report) return <div className="container" style={{ padding: '2rem' }}>報告が見つかりません。</div>;

  return (
    <>
      <header className="header">
        <div className="container header-inner">
          <h1>実績報告詳細</h1>
          <Link href="/report-list" className="btn btn-outline-light">一覧へ</Link>
        </div>
      </header>
      <main className="container" style={{ paddingBottom: '2rem' }}>
        <div className="card">
          <p><strong>報告年月:</strong> {report.year_month}</p>
          <p><strong>スタッフ名:</strong> {report.staff_name}</p>
          <p><strong>店舗:</strong> {report.store_name}</p>
          <p><strong>セッション本数:</strong> {report.session_count}</p>
          <p><strong>出勤回数:</strong> {report.attendance_count}</p>
          <p><strong>報告日時:</strong> {report.report_datetime ? new Date(report.report_datetime).toLocaleString('ja-JP') : '-'}</p>
        </div>
        <div className="card">
          <h2>売上顧客</h2>
          {salesCustomers.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', margin: 0 }}>なし</p>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--border-color)', textAlign: 'left' }}>
                  <th style={{ padding: '0.5rem' }}>顧客名</th>
                  <th style={{ padding: '0.5rem' }}>種別</th>
                  <th style={{ padding: '0.5rem' }}>金額</th>
                  <th style={{ padding: '0.5rem' }}>コース</th>
                </tr>
              </thead>
              <tbody>
                {salesCustomers.map((c, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '0.5rem' }}>{c.customer_name}</td>
                    <td style={{ padding: '0.5rem' }}>{c.type}</td>
                    <td style={{ padding: '0.5rem' }}>¥{Number(c.amount).toLocaleString()}</td>
                    <td style={{ padding: '0.5rem' }}>{c.course ?? '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </>
  );
}
