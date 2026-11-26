import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUserFromRequest } from '@/lib/server-auth';

export async function GET(req: NextRequest) {
  const session = getAuthenticatedUserFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Not authenticated.' }, { status: 401 });
  }
  return NextResponse.json({
    user: {
      id: session.sub,
      name: session.name,
      email: session.email,
    },
  });
}
