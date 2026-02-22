import { NextRequest, NextResponse } from 'next/server';
import { getSupabase } from '@/lib/supabase';
import { getSession } from '@/lib/auth';

/** 顧客一覧取得（アクセス可能店舗でフィルタ） */
export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'ログインが必要です' }, { status: 401 });
    }

    const supabase = getSupabase();
    let q = supabase.from('customers').select('*').order('registered_at', { ascending: false });

    if (session.role === 'FCオーナー' && session.storeName) {
      q = q.eq('store', session.storeName);
    } else if (session.role === 'スタッフ' && session.belongStores?.length) {
      q = q.in('store', session.belongStores);
    }

    const { data, error } = await q;
    if (error) throw error;
    return NextResponse.json(data ?? []);
  } catch (e) {
    console.error('customers GET error:', e);
    return NextResponse.json(
      { error: '顧客一覧の取得に失敗しました' },
      { status: 500 }
    );
  }
}

/** 顧客新規登録 */
export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'ログインが必要です' }, { status: 401 });
    }

    const body = await request.json();
    const store = String(body.store ?? '').trim();
    if (!store) {
      return NextResponse.json(
        { success: false, message: '店舗を選択してください' },
        { status: 400 }
      );
    }

    const supabase = getSupabase();
    const { data: stores } = await supabase.from('stores').select('name, code').eq('name', store).single();
    const code = (stores as { code?: string } | null)?.code ?? store.substring(0, 3).toUpperCase();

    const { data: maxRow } = await supabase
      .from('customers')
      .select('id')
      .like('id', `${code}-%`)
      .order('id', { ascending: false })
      .limit(1)
      .single();

    let nextNum = 1;
    if (maxRow?.id) {
      const m = String((maxRow as { id: string }).id).match(/-(\d+)$/);
      if (m) nextNum = parseInt(m[1], 10) + 1;
    }
    const customerId = `${code}-${String(nextNum).padStart(3, '0')}`;

    const row = {
      id: customerId,
      store: body.store ?? '',
      staff_person: body.staffPerson ?? session.staffName ?? '',
      status: body.status ?? '',
      date: body.date ?? '',
      name: String(body.name ?? '').trim(),
      gender: body.gender ?? '',
      age: body.age ?? '',
      birthday: body.birthday ?? '',
      address: body.address ?? '',
      family: body.family ?? '',
      purpose: body.purpose ?? '',
      source: body.source ?? '',
      posting_date: body.postingDate ?? '',
      inquiry_datetime: body.inquiryDateTime ?? '',
      area: body.area ?? '',
      envelope: body.envelope ?? '',
      decision: body.decision ?? '',
      staff: body.staff ?? session.staffName ?? '',
      course: body.course ?? '',
      payment_status: body.paymentStatus ?? '',
      supplement: body.supplement ?? '',
      sales: body.sales ?? '',
      unit_price: body.unitPrice ?? '',
    };

    const { error } = await supabase.from('customers').insert(row);
    if (error) throw error;
    return NextResponse.json({
      success: true,
      message: '顧客を登録しました',
      customerId,
      customerName: row.name,
    });
  } catch (e) {
    console.error('customers POST error:', e);
    return NextResponse.json(
      { success: false, message: '登録に失敗しました' },
      { status: 500 }
    );
  }
}
