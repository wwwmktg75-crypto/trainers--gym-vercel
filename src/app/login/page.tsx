'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ loginId, password }),
      });
      const data = await res.json();
      if (!data.success) {
        setError(data.message || 'ログインに失敗しました');
        setLoading(false);
        return;
      }
      router.push('/');
      router.refresh();
    } catch {
      setError('通信エラーが発生しました');
      setLoading(false);
    }
  };

  return (
    <>
      <header className="header">
        <div className="container header-inner">
          <h1>トレーナーズジム 経営管理ダッシュボード</h1>
        </div>
      </header>

      <main className="container" style={{ maxWidth: '400px', paddingTop: '2rem' }}>
        <div className="card">
          <h2>ログイン</h2>
          <form onSubmit={handleSubmit}>
            {error && (
              <div className="alert alert-error">{error}</div>
            )}
            <div className="form-group">
              <label htmlFor="loginId">ログインID</label>
              <input
                id="loginId"
                type="text"
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                placeholder="メールアドレスまたはログインID"
                autoComplete="username"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="password">パスワード</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%' }}
              disabled={loading}
            >
              {loading ? 'ログイン中…' : 'ログイン'}
            </button>
          </form>
        </div>
      </main>
    </>
  );
}
