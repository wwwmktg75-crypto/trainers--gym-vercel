import { NextRequest, NextResponse } from 'next/server';
import { getSupabase } from '@/lib/supabase';
import { getSession } from '@/lib/auth';

/** 実績報告1件取得＋売上顧客一覧 */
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
    const { data: report, error: e1 } = await supabase
      .from('performance_reports')
      .select('*')
      .eq('id', id)
      .single();

    if (e1 || !report) {
      return NextResponse.json({ error: '実績報告が見つかりません' }, { status: 404 });
    }

    const storeName = (report as { store_name?: string }).store_name;
    if (session.role === 'FCオーナー' && storeName !== session.storeName) {
      return NextResponse.json({ error: '権限がありません' }, { status: 403 });
    }
    if (session.role === 'スタッフ' && session.belongStores?.length && !session.belongStores.includes(storeName ?? '')) {
      return NextResponse.json({ error: '権限がありません' }, { status: 403 });
    }

    const { data: sales } = await supabase
      .from('sales_customers')
      .select('*')
      .eq('report_id', id)
      .order('created_at', { ascending: true });

    return NextResponse.json({
      report,
      salesCustomers: sales ?? [],
    });
  } catch (e) {
    console.error('performance-reports [id] GET error:', e);
    return NextResponse.json(
      { error: '取得に失敗しました' },
      { status: 500 }
    );
  }
}
