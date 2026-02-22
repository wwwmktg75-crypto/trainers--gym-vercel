'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Report {
  id: string;
  year_month: string;
  staff_name: string;
  store_name: string;
  session_count: number;
  report_datetime: string;
}

export default function ReportListPage() {
  const [list, setList] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/auth/session');
        const data = await res.json();
        if (!data.user) {
          window.location.href = '/login';
          return;
        }
        const r = await fetch('/api/performance-reports');
        if (r.ok) {
          const arr = await r.json();
          setList(Array.isArray(arr) ? arr : []);
        }
      } catch {
        window.location.href = '/login';
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <div className="container" style={{ padding: '2rem', textAlign: 'center' }}>読み込み中…</div>;

  return (
    <>
      <header className="header">
        <div className="container header-inner">
          <h1>実績報告一覧</h1>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Link href="/report" className="btn btn-outline-light">新規報告</Link>
            <Link href="/" className="btn btn-outline-light">ダッシュボードへ</Link>
          </div>
        </div>
      </header>
      <main className="container" style={{ paddingBottom: '2rem' }}>
        <div className="card">
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--border-color)', textAlign: 'left' }}>
                <th style={{ padding: '0.5rem' }}>報告年月</th>
                <th style={{ padding: '0.5rem' }}>スタッフ</th>
                <th style={{ padding: '0.5rem' }}>店舗</th>
                <th style={{ padding: '0.5rem' }}>セッション本数</th>
                <th style={{ padding: '0.5rem' }}>報告日時</th>
                <th style={{ padding: '0.5rem' }}></th>
              </tr>
            </thead>
            <tbody>
              {list.map((r) => (
                <tr key={r.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '0.5rem' }}>{r.year_month}</td>
                  <td style={{ padding: '0.5rem' }}>{r.staff_name}</td>
                  <td style={{ padding: '0.5rem' }}>{r.store_name}</td>
                  <td style={{ padding: '0.5rem' }}>{r.session_count}</td>
                  <td style={{ padding: '0.5rem' }}>{r.report_datetime ? new Date(r.report_datetime).toLocaleString('ja-JP') : '-'}</td>
                  <td style={{ padding: '0.5rem' }}>
                    <Link href={`/report/${r.id}`}>詳細</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {list.length === 0 && (
            <p style={{ padding: '1rem', color: 'var(--text-secondary)', margin: 0 }}>実績報告がありません。</p>
          )}
        </div>
      </main>
    </>
  );
}
