'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface StoreSummary {
  storeName: string;
  totalSessions: number;
  totalSales: number;
  reportCount: number;
}

export default function DashboardPage() {
  const [summaries, setSummaries] = useState<StoreSummary[]>([]);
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
        const r = await fetch('/api/dashboard/summary');
        if (r.ok) {
          const data = await r.json();
          setSummaries(data.stores ?? []);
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
          <h1>売上管理</h1>
          <Link href="/" className="btn btn-outline-light">ダッシュボードへ</Link>
        </div>
      </header>
      <main className="container" style={{ paddingBottom: '2rem' }}>
        <div className="card">
          <h2>店舗別サマリー</h2>
          <div className="grid grid-3" style={{ marginTop: '0.5rem' }}>
            {summaries.map((s) => (
              <div key={s.storeName} className="card" style={{ marginBottom: 0 }}>
                <strong>{s.storeName}</strong>
                <p style={{ margin: '0.5rem 0 0', fontSize: '0.9rem' }}>
                  セッション: {s.totalSessions} 本 / 報告: {s.reportCount} 件
                </p>
                <p style={{ margin: '0.25rem 0 0', fontSize: '1rem', fontWeight: 600 }}>
                  ¥{Number(s.totalSales).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
          {summaries.length === 0 && (
            <p style={{ color: 'var(--text-secondary)', margin: 0 }}>データがありません。</p>
          )}
        </div>
      </main>
    </>
  );
}
