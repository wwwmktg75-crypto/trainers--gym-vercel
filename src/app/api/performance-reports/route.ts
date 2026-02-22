import { NextRequest, NextResponse } from 'next/server';
import { getSupabase } from '@/lib/supabase';
import { getSession } from '@/lib/auth';

/** 実績報告一覧（権限に応じてフィルタ） */
export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'ログインが必要です' }, { status: 401 });
    }

    const supabase = getSupabase();
    let q = supabase
      .from('performance_reports')
      .select('*')
      .order('report_datetime', { ascending: false });

    if (session.role === 'FCオーナー' && session.storeName) {
      q = q.eq('store_name', session.storeName);
    } else if (session.role === 'スタッフ' && session.belongStores?.length) {
      q = q.in('store_name', session.belongStores);
    }

    const { data, error } = await q;
    if (error) throw error;
    return NextResponse.json(data ?? []);
  } catch (e) {
    console.error('performance-reports GET error:', e);
    return NextResponse.json(
      { error: '実績報告一覧の取得に失敗しました' },
      { status: 500 }
    );
  }
}

/** 実績報告を新規保存 */
export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'ログインが必要です' }, { status: 401 });
    }

    const body = await request.json();
    const yearMonth = String(body.yearMonth ?? '').trim();
    const storeName = String(body.storeName ?? '').trim();
    if (!yearMonth || !storeName) {
      return NextResponse.json(
        { success: false, message: '報告年月と店舗を選択してください' },
        { status: 400 }
      );
    }

    const supabase = getSupabase();
    const reportRow = {
      year_month: yearMonth,
      staff_name: session.staffName,
      store_name: storeName,
      session_count: Number(body.sessionCount) || 0,
      attendance_count: Number(body.attendanceCount) || 0,
      end_next_month_count: Number(body.endNextMonthCount) || 0,
      current_customer_count: Number(body.currentCustomerCount) || 0,
      desired_customer_count: Number(body.desiredCustomerCount) || 0,
      sales_customer_count: Array.isArray(body.salesCustomers) ? body.salesCustomers.length : 0,
    };

    const { data: inserted, error: errReport } = await supabase
      .from('performance_reports')
      .insert(reportRow)
      .select('id, report_datetime')
      .single();

    if (errReport) throw errReport;
    const reportId = (inserted as { id: string }).id;
    const reportDatetime = (inserted as { report_datetime?: string }).report_datetime;

    const salesCustomers = Array.isArray(body.salesCustomers) ? body.salesCustomers : [];
    if (salesCustomers.length) {
      const rows = salesCustomers.map((c: Record<string, unknown>) => ({
        report_id: reportId,
        year_month: yearMonth,
        staff_name: session.staffName,
        customer_name: c.name ?? c.customerName ?? '',
        type: c.type ?? '',
        store_name: storeName,
        report_datetime: reportDatetime,
        amount: Number(c.sales ?? c.amount) || 0,
        course: c.course ?? '',
        payment_status: c.paymentStatus ?? '',
      }));
      await supabase.from('sales_customers').insert(rows);
    }

    return NextResponse.json({
      success: true,
      message: '実績報告を保存しました',
      reportId,
    });
  } catch (e) {
    console.error('performance-reports POST error:', e);
    return NextResponse.json(
      { success: false, message: '保存に失敗しました' },
      { status: 500 }
    );
  }
}
