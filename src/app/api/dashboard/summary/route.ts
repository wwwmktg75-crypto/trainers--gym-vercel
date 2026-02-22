import { NextResponse } from 'next/server';
import { getSupabase } from '@/lib/supabase';
import { getSession } from '@/lib/auth';

/** 全店舗サマリー（経営オーナー用）または自店舗のみ */
export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'ログインが必要です' }, { status: 401 });
    }

    const supabase = getSupabase();

    if (session.role === '経営オーナー') {
      const { data: stores } = await supabase.from('stores').select('name, code, sort_order').order('sort_order');
      const { data: reports } = await supabase
        .from('performance_reports')
        .select('store_name, year_month, session_count, sales_customer_count');
      const { data: sales } = await supabase
        .from('sales_customers')
        .select('store_name, year_month, amount');

      const summaries = (stores ?? []).map((s: { name: string; code: string }) => {
        const storeName = s.name;
        const storeReports = (reports ?? []).filter((r: { store_name?: string }) => r.store_name === storeName);
        const storeSales = (sales ?? []).filter((r: { store_name?: string }) => r.store_name === storeName);
        const totalSessions = storeReports.reduce((a: number, r: { session_count?: number }) => a + (r.session_count ?? 0), 0);
        const totalSales = storeSales.reduce((a: number, r: { amount?: number }) => a + Number(r.amount ?? 0), 0);
        return {
          storeName,
          storeCode: (s as { code?: string }).code,
          totalSessions,
          totalSales,
          reportCount: storeReports.length,
        };
      });
      return NextResponse.json({ stores: summaries });
    }

    const storeFilter = session.role === 'FCオーナー' ? session.storeName : session.belongStores;
    const storesList = Array.isArray(storeFilter) ? storeFilter : [storeFilter].filter(Boolean);
    if (storesList.length === 0) {
      return NextResponse.json({ stores: [] });
    }

    const { data: reports } = await supabase
      .from('performance_reports')
      .select('store_name, session_count, sales_customer_count')
      .in('store_name', storesList);
    const { data: sales } = await supabase
      .from('sales_customers')
      .select('store_name, amount')
      .in('store_name', storesList);

    const summaries = storesList.map((storeName: string) => {
      const storeReports = (reports ?? []).filter((r: { store_name?: string }) => r.store_name === storeName);
      const storeSales = (sales ?? []).filter((r: { store_name?: string }) => r.store_name === storeName);
      const totalSessions = storeReports.reduce((a: number, r: { session_count?: number }) => a + (r.session_count ?? 0), 0);
      const totalSales = storeSales.reduce((a: number, r: { amount?: number }) => a + Number(r.amount ?? 0), 0);
      return {
        storeName,
        storeCode: storeName.substring(0, 3),
        totalSessions,
        totalSales,
        reportCount: storeReports.length,
      };
    });

    return NextResponse.json({ stores: summaries });
  } catch (e) {
    console.error('dashboard summary error:', e);
    return NextResponse.json(
      { error: 'サマリーの取得に失敗しました' },
      { status: 500 }
    );
  }
}
