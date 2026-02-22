'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface SessionUser {
  staffName: string;
  role: string;
  storeName: string;
  belongStores: string[];
}

interface StoreSummary {
  storeName: string;
  storeCode: string;
  totalSessions: number;
  totalSales: number;
  reportCount: number;
}

export default function HomePage() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [summaries, setSummaries] = useState<StoreSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const sessionRes = await fetch('/api/auth/session');
        const sessionData = await sessionRes.json();
        if (!sessionData.user) {
          window.location.href = '/login';
          return;
        }
        setUser(sessionData.user);

        const summaryRes = await fetch('/api/dashboard/summary');
        if (summaryRes.ok) {
          const data = await summaryRes.json();
          setSummaries(data.stores ?? []);
        }
      } catch {
        window.location.href = '/login';
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/login';
  };

  if (loading) {
    return (
      <div className="container" style={{ paddingTop: '2rem', textAlign: 'center' }}>
        読み込み中…
      </div>
    );
  }

  return (
    <>
      <header className="header">
        <div className="container header-inner">
          <h1>トレーナーズジム 経営管理ダッシュボード</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ fontSize: '0.9rem', opacity: 0.9 }}>
              {user?.staffName}（{user?.role}）
            </span>
            <button type="button" className="btn btn-outline-light" onClick={handleLogout}>
              ログアウト
            </button>
          </div>
        </div>
      </header>

      <main className="container" style={{ paddingBottom: '2rem' }}>
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h2>メニュー</h2>
          <div className="grid grid-2" style={{ marginTop: '0.5rem' }}>
            <Link href="/customers" className="card" style={{ marginBottom: 0 }}>
              顧客一覧
            </Link>
            <Link href="/report" className="card" style={{ marginBottom: 0 }}>
              実績報告
            </Link>
            <Link href="/report-list" className="card" style={{ marginBottom: 0 }}>
              実績報告一覧
            </Link>
            {user?.role !== 'スタッフ' && (
              <Link href="/dashboard" className="card" style={{ marginBottom: 0 }}>
                売上管理
              </Link>
            )}
          </div>
        </div>

        <div className="card">
          <h2>店舗サマリー</h2>
          <div className="grid grid-3" style={{ marginTop: '0.5rem' }}>
            {summaries.map((s) => (
              <div key={s.storeName} className="card" style={{ marginBottom: 0 }}>
                <strong>{s.storeName}</strong>
                <p style={{ margin: '0.5rem 0 0', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  セッション合計: {s.totalSessions} 本 / 報告件数: {s.reportCount}
                </p>
                <p style={{ margin: '0.25rem 0 0', fontSize: '0.9rem' }}>
                  売上合計: ¥{Number(s.totalSales).toLocaleString()}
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
