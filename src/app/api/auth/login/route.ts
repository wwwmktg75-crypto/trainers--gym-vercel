import { NextRequest, NextResponse } from 'next/server';
import { getSupabase } from '@/lib/supabase';
import { hashPassword, setSessionCookie, type SessionUser } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const loginId = String(body.loginId ?? body.email ?? '').trim();
    const password = String(body.password ?? '').trim();

    if (!loginId || !password) {
      return NextResponse.json(
        { success: false, message: 'ログインIDとパスワードを入力してください' },
        { status: 400 }
      );
    }

    const supabase = getSupabase();
    const { data: rows, error } = await supabase
      .from('staff_master')
      .select('id, email, password_hash, role, store_name, staff_name, belong_stores, work_stores')
      .eq('email', loginId)
      .limit(1);

    if (error) {
      console.error('auth login supabase error:', error);
      return NextResponse.json(
        { success: false, message: '認証エラーが発生しました' },
        { status: 500 }
      );
    }

    const staff = rows?.[0];
    if (!staff) {
      return NextResponse.json(
        { success: false, message: 'ログインIDまたはパスワードが正しくありません' },
        { status: 401 }
      );
    }

    const passwordHash = hashPassword(password);
    if (staff.password_hash !== passwordHash) {
      return NextResponse.json(
        { success: false, message: 'ログインIDまたはパスワードが正しくありません' },
        { status: 401 }
      );
    }

    const belongStores = Array.isArray(staff.belong_stores) ? staff.belong_stores : [];
    const workStores = Array.isArray(staff.work_stores) ? staff.work_stores : belongStores;
    const storeName = staff.store_name || (belongStores[0] ?? '');

    const session: SessionUser = {
      sessionId: crypto.randomUUID(),
      userId: staff.email,
      role: (staff.role as SessionUser['role']) || 'スタッフ',
      storeName,
      staffName: staff.staff_name || staff.email,
      belongStores,
      workStores,
      loginTime: new Date().toISOString(),
    };

    const cookieHeader = setSessionCookie(session);
    const res = NextResponse.json({
      success: true,
      user: {
        staffName: session.staffName,
        role: session.role,
        storeName: session.storeName,
        belongStores: session.belongStores,
      },
    });
    res.headers.set('Set-Cookie', cookieHeader);
    return res;
  } catch (e) {
    console.error('login error:', e);
    return NextResponse.json(
      { success: false, message: 'ログイン処理中にエラーが発生しました' },
      { status: 500 }
    );
  }
}
