'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';

interface Customer {
  id: string;
  store: string;
  name: string;
  staff?: string;
  status?: string;
  date?: string;
  course?: string;
  payment_status?: string;
  address?: string;
  registered_at?: string;
}

export default function CustomerDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [customer, setCustomer] = useState<Customer | null>(null);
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
        const r = await fetch(`/api/customers/${id}`);
        if (r.ok) {
          const data = await r.json();
          setCustomer(data);
        } else {
          setCustomer(null);
        }
      } catch {
        setCustomer(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading) return <div className="container" style={{ padding: '2rem', textAlign: 'center' }}>読み込み中…</div>;
  if (!customer) return <div className="container" style={{ padding: '2rem' }}>顧客が見つかりません。</div>;

  return (
    <>
      <header className="header">
        <div className="container header-inner">
          <h1>顧客詳細</h1>
          <Link href="/customers" className="btn btn-outline-light">一覧へ</Link>
        </div>
      </header>
      <main className="container" style={{ paddingBottom: '2rem' }}>
        <div className="card">
          <p><strong>会員ID:</strong> {customer.id}</p>
          <p><strong>名前:</strong> {customer.name}</p>
          <p><strong>店舗:</strong> {customer.store}</p>
          <p><strong>担当:</strong> {customer.staff ?? '-'}</p>
          <p><strong>ステータス:</strong> {customer.status ?? '-'}</p>
          <p><strong>日付:</strong> {customer.date ?? '-'}</p>
          <p><strong>コース:</strong> {customer.course ?? '-'}</p>
          <p><strong>支払い状況:</strong> {customer.payment_status ?? '-'}</p>
          {customer.address && <p><strong>住所:</strong> {customer.address}</p>}
          <p><strong>登録日時:</strong> {customer.registered_at ? new Date(customer.registered_at).toLocaleString('ja-JP') : '-'}</p>
        </div>
      </main>
    </>
  );
}
