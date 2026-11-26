import { NextRequest, NextResponse } from 'next/server';
import { registerServerUser } from '@/lib/server-auth';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = typeof body?.name === 'string' ? body.name : '';
    const email = typeof body?.email === 'string' ? body.email : '';
    const password = typeof body?.password === 'string' ? body.password : '';

    const result = await registerServerUser(name, email, password);
    if (!result.ok) {
      const status = result.error.includes('already exists') ? 409 : 400;
      return NextResponse.json({ error: result.error }, { status });
    }

    return NextResponse.json(
      { user: result.user, token: result.token },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: 'Unable to create account right now.' },
      { status: 500 }
    );
  }
}
