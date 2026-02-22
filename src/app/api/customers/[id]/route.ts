import { NextRequest, NextResponse } from 'next/server';
import { getSupabase } from '@/lib/supabase';
import { getSession } from '@/lib/auth';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'ログインが必要です' }, { status: 401 });
    }

    const id = (await params).id;
    const supabase = getSupabase();
    const { data, error } = await supabase.from('customers').select('*').eq('id', id).single();
    if (error || !data) {
      return NextResponse.json({ error: '顧客が見つかりません' }, { status: 404 });
    }

    const store = (data as { store?: string }).store;
    if (session.role === 'FCオーナー' && store !== session.storeName) {
      return NextResponse.json({ error: '権限がありません' }, { status: 403 });
    }
    if (session.role === 'スタッフ' && session.belongStores?.length && !session.belongStores.includes(store ?? '')) {
      return NextResponse.json({ error: '権限がありません' }, { status: 403 });
    }

    return NextResponse.json(data);
  } catch (e) {
    console.error('customer GET error:', e);
    return NextResponse.json(
      { error: '取得に失敗しました' },
      { status: 500 }
    );
  }
}
