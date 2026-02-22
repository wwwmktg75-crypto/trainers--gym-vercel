'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Customer {
  id: string;
  store: string;
  name: string;
  status?: string;
  staff?: string;
  registered_at?: string;
}

export default function CustomersPage() {
  const [list, setList] = useState<Customer[]>([]);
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
        const r = await fetch('/api/customers');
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
          <h1>顧客一覧</h1>
          <Link href="/" className="btn btn-outline-light">ダッシュボードへ</Link>
        </div>
      </header>
      <main className="container" style={{ paddingBottom: '2rem' }}>
        <div className="card">
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--border-color)', textAlign: 'left' }}>
                <th style={{ padding: '0.5rem' }}>会員ID</th>
                <th style={{ padding: '0.5rem' }}>名前</th>
                <th style={{ padding: '0.5rem' }}>店舗</th>
                <th style={{ padding: '0.5rem' }}>担当</th>
                <th style={{ padding: '0.5rem' }}>ステータス</th>
                <th style={{ padding: '0.5rem' }}></th>
              </tr>
            </thead>
            <tbody>
              {list.map((c) => (
                <tr key={c.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '0.5rem' }}>{c.id}</td>
                  <td style={{ padding: '0.5rem' }}>{c.name}</td>
                  <td style={{ padding: '0.5rem' }}>{c.store}</td>
                  <td style={{ padding: '0.5rem' }}>{c.staff ?? '-'}</td>
                  <td style={{ padding: '0.5rem' }}>{c.status ?? '-'}</td>
                  <td style={{ padding: '0.5rem' }}>
                    <Link href={`/customers/${c.id}`}>詳細</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {list.length === 0 && (
            <p style={{ padding: '1rem', color: 'var(--text-secondary)', margin: 0 }}>顧客が登録されていません。</p>
          )}
        </div>
      </main>
    </>
  );
}
