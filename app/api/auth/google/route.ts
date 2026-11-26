import { NextRequest, NextResponse } from 'next/server';
import firebaseConfig from '@/firebase-applet-config.json';
import { loginOrCreateGoogleUser } from '@/lib/server-auth';

interface IdentityToolkitUser {
  email?: string;
  emailVerified?: boolean;
  displayName?: string;
}

interface GoogleUserInfo {
  email?: string;
  email_verified?: boolean;
  name?: string;
}

async function verifyFirebaseIdToken(
  idToken: string
): Promise<{ email: string; name: string } | null> {
  if (!firebaseConfig?.apiKey || !idToken) return null;
  const endpoint = `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseConfig.apiKey)}`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken }),
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { users?: IdentityToolkitUser[] };
  const user = data?.users?.[0];
  if (!user?.email || user.emailVerified !== true) {
    return null;
  }
  return {
    email: user.email,
    name: user.displayName ?? user.email.split('@')[0] ?? 'Google User',
  };
}

async function verifyGoogleAccessToken(
  accessToken: string
): Promise<{ email: string; name: string } | null> {
  if (!accessToken) return null;
  const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) return null;
  const info = (await res.json()) as GoogleUserInfo;
  if (!info?.email || info.email_verified !== true) {
    return null;
  }
  return {
    email: info.email,
    name: info.name ?? info.email.split('@')[0] ?? 'Google User',
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const idToken = typeof body?.idToken === 'string' ? body.idToken.trim() : '';
    const accessToken = typeof body?.accessToken === 'string' ? body.accessToken.trim() : '';

    if (!idToken && !accessToken) {
      return NextResponse.json(
        { error: 'Google sign-in credential is required.' },
        { status: 400 }
      );
    }

    let verified: { email: string; name: string } | null = null;
    if (idToken) {
      verified = await verifyFirebaseIdToken(idToken);
    }
    if (!verified && accessToken) {
      verified = await verifyGoogleAccessToken(accessToken);
    }

    if (!verified) {
      return NextResponse.json(
        { error: 'Unable to verify Google account. Please try again.' },
        { status: 401 }
      );
    }

    const result = await loginOrCreateGoogleUser(verified.email, verified.name);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ user: result.user, token: result.token });
  } catch {
    return NextResponse.json(
      { error: 'Unable to complete Google sign-in right now.' },
      { status: 500 }
    );
  }
}
