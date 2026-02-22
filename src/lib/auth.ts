import { cookies } from 'next/headers';
import { createHash } from 'crypto';

/** セッションに格納するユーザー情報（GAS の session に相当） */
export interface SessionUser {
  sessionId: string;
  userId: string;
  role: '経営オーナー' | 'FCオーナー' | 'スタッフ';
  storeName: string;
  staffName: string;
  belongStores: string[];
  workStores: string[];
  loginTime: string;
}

const COOKIE_NAME = 'trainers_session';
const SESSION_SECRET = process.env.SESSION_SECRET || 'dev-secret-change-in-production';

/** パスワードを SHA-256 でハッシュ（GAS の MD5 より安全。新規はこちらを使用） */
export function hashPassword(password: string): string {
  return createHash('sha256').update(password, 'utf8').digest('base64');
}

/** 署名付きセッション文字列を生成（簡易。本番では jwt 推奨） */
function signSession(session: SessionUser): string {
  const payload = JSON.stringify(session);
  const signature = createHash('sha256')
    .update(payload + SESSION_SECRET, 'utf8')
    .digest('hex')
    .slice(0, 16);
  return Buffer.from(payload, 'utf8').toString('base64url') + '.' + signature;
}

/** 署名を検証してセッションを復元 */
function verifySession(token: string): SessionUser | null {
  try {
    const [payloadB64, sig] = token.split('.');
    if (!payloadB64 || !sig) return null;
    const payload = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8')
    ) as SessionUser;
    const expected = createHash('sha256')
      .update(JSON.stringify(payload) + SESSION_SECRET, 'utf8')
      .digest('hex')
      .slice(0, 16);
    if (expected !== sig) return null;
    return payload;
  } catch {
    return null;
  }
}

/** クッキーにセッションを設定（API Route 内で使用） */
export function setSessionCookie(session: SessionUser): string {
  const value = signSession(session);
  return `${COOKIE_NAME}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400*7`; // 7日
}

/** 現在のセッションを取得（サーバー側） */
export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const cookie = cookieStore.get(COOKIE_NAME);
  if (!cookie?.value) return null;
  return verifySession(cookie.value);
}

/** ログアウト用：クッキー削除 */
export function clearSessionCookie(): string {
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}
