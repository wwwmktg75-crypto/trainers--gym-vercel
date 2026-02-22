'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Store {
  id: string;
  name: string;
  code: string;
}

export default function ReportFormPage() {
  const [stores, setStores] = useState<Store[]>([]);
  const [yearMonth, setYearMonth] = useState('');
  const [storeName, setStoreName] = useState('');
  const [sessionCount, setSessionCount] = useState(0);
  const [attendanceCount, setAttendanceCount] = useState(0);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    const y = new Date().getFullYear();
    const m = new Date().getMonth() + 1;
    setYearMonth(`${y}年${m}月`);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const s = await fetch('/api/auth/session');
        const d = await s.json();
        if (!d.user) {
          window.location.href = '/login';
          return;
        }
        const r = await fetch('/api/stores');
        if (r.ok) {
          const arr = await r.json();
          setStores(Array.isArray(arr) ? arr : []);
          if (arr?.length && !storeName) setStoreName(arr[0].name);
        }
      } catch {
        window.location.href = '/login';
      }
    })();
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setSaving(true);
    try {
      const res = await fetch('/api/performance-reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          yearMonth,
          storeName,
          sessionCount,
          attendanceCount,
          endNextMonthCount: 0,
          currentCustomerCount: 0,
          desiredCustomerCount: 0,
          salesCustomers: [],
        }),
      });
      const data = await res.json();
      if (data.success) {
        setMessage({ type: 'ok', text: '実績報告を保存しました。' });
        setSessionCount(0);
        setAttendanceCount(0);
      } else {
        setMessage({ type: 'err', text: data.message || '保存に失敗しました' });
      }
    } catch {
      setMessage({ type: 'err', text: '通信エラー' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <header className="header">
        <div className="container header-inner">
          <h1>実績報告</h1>
          <Link href="/report-list" className="btn btn-outline-light">一覧へ</Link>
        </div>
      </header>
      <main className="container" style={{ maxWidth: '560px', paddingBottom: '2rem' }}>
        <div className="card">
          <h2>新規実績報告</h2>
          {message && (
            <div className={message.type === 'ok' ? 'alert alert-success' : 'alert alert-error'}>
              {message.text}
            </div>
          )}
          <form onSubmit={submit}>
            <div className="form-group">
              <label>報告年月</label>
              <input
                type="text"
                value={yearMonth}
                onChange={(e) => setYearMonth(e.target.value)}
                placeholder="例: 2026年1月"
                required
              />
            </div>
            <div className="form-group">
              <label>店舗</label>
              <select
                style={{ width: '100%', padding: '0.5rem 0.75rem', border: '1px solid var(--border-color)', borderRadius: 8 }}
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                required
              >
                <option value="">選択してください</option>
                {stores.map((s) => (
                  <option key={s.id} value={s.name}>{s.name}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>セッション本数</label>
              <input
                type="number"
                min={0}
                value={sessionCount}
                onChange={(e) => setSessionCount(parseInt(e.target.value, 10) || 0)}
              />
            </div>
            <div className="form-group">
              <label>出勤回数</label>
              <input
                type="number"
                min={0}
                value={attendanceCount}
                onChange={(e) => setAttendanceCount(parseInt(e.target.value, 10) || 0)}
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? '保存中…' : '保存'}
            </button>
          </form>
        </div>
      </main>
    </>
  );
}
