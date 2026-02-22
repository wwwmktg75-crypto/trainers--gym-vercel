import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ user: null }, { status: 200 });
  }
  return NextResponse.json({
    user: {
      sessionId: session.sessionId,
      userId: session.userId,
      role: session.role,
      storeName: session.storeName,
      staffName: session.staffName,
      belongStores: session.belongStores,
      workStores: session.workStores,
      loginTime: session.loginTime,
    },
  });
}
