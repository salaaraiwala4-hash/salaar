import {
  createHmac,
  randomBytes,
  randomUUID,
  scryptSync,
  timingSafeEqual,
} from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import type { NextRequest } from 'next/server';

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  passwordSalt: string;
  authProvider?: 'password' | 'google';
  createdAt: string;
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

interface SessionPayload {
  sub: string;
  email: string;
  name: string;
  exp: number;
}

const DATA_DIR = path.join(process.cwd(), '.data');
const USERS_PATH = path.join(DATA_DIR, 'users.json');

const globalForAuth = globalThis as typeof globalThis & {
  __namemintSessionSecret?: string;
};

function getSessionSecret(): string {
  const envSecret = process.env.SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return envSecret;
  }
  if (!globalForAuth.__namemintSessionSecret) {
    globalForAuth.__namemintSessionSecret = randomBytes(32).toString('hex');
  }
  return globalForAuth.__namemintSessionSecret;
}

export function hashPassword(password: string, existingSalt?: string): { hash: string; salt: string } {
  const salt = existingSalt ?? randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return { hash, salt };
}

export function verifyPassword(password: string, storedHash: string, storedSalt: string): boolean {
  if (!storedHash || !storedSalt) return false;
  const candidate = scryptSync(password, storedSalt, 64);
  const target = Buffer.from(storedHash, 'hex');
  if (candidate.length !== target.length) return false;
  return timingSafeEqual(candidate, target);
}

export function signSessionToken(user: PublicUser, ttlSeconds = 60 * 60 * 24 * 7): string {
  const payload: SessionPayload = {
    sub: user.id,
    email: user.email,
    name: user.name,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  if (!token || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    if (!parsed?.sub || !parsed?.email || typeof parsed.exp !== 'number') {
      return null;
    }
    if (parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function getAuthenticatedUserFromRequest(req: NextRequest): SessionPayload | null {
  const authHeader = req.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  return verifySessionToken(token);
}

export async function readUsers(): Promise<StoredUser[]> {
  try {
    const raw = await fs.readFile(USERS_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredUser[]) : [];
  } catch {
    return [];
  }
}

async function writeUsers(users: StoredUser[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(USERS_PATH, JSON.stringify(users, null, 2), 'utf8');
}

export function toPublicUser(user: StoredUser): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
}

export function validateEmailAndPassword(
  email: string,
  password: string,
  name?: string,
  requireName = false
): { valid: boolean; cleanEmail: string; cleanName: string; error?: string } {
  const cleanEmail = email.trim().toLowerCase();
  const cleanName = (name ?? '').trim();

  if (requireName && cleanName.length < 2) {
    return {
      valid: false,
      cleanEmail,
      cleanName,
      error: 'Enter your name (at least 2 characters).',
    };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return {
      valid: false,
      cleanEmail,
      cleanName,
      error: 'Enter a valid email address.',
    };
  }

  if (password.length < 6) {
    return {
      valid: false,
      cleanEmail,
      cleanName,
      error: 'Password must be at least 6 characters long.',
    };
  }

  return { valid: true, cleanEmail, cleanName };
}

export async function registerServerUser(
  name: string,
  email: string,
  password: string
): Promise<{ ok: true; user: PublicUser; token: string } | { ok: false; error: string }> {
  const check = validateEmailAndPassword(email, password, name, true);
  if (!check.valid) {
    return { ok: false, error: check.error ?? 'Invalid account details.' };
  }

  const users = await readUsers();
  if (users.some((u) => u.email.toLowerCase() === check.cleanEmail)) {
    return { ok: false, error: 'An account with this email already exists. Sign in instead.' };
  }

  const { hash, salt } = hashPassword(password);
  const newUser: StoredUser = {
    id: randomUUID(),
    name: check.cleanName,
    email: check.cleanEmail,
    passwordHash: hash,
    passwordSalt: salt,
    authProvider: 'password',
    createdAt: new Date().toISOString(),
  };

  await writeUsers([...users, newUser]);
  const publicUser = toPublicUser(newUser);
  const token = signSessionToken(publicUser);
  return { ok: true, user: publicUser, token };
}

export async function loginServerUser(
  email: string,
  password: string
): Promise<{ ok: true; user: PublicUser; token: string } | { ok: false; error: string }> {
  const check = validateEmailAndPassword(email, password);
  if (!check.valid) {
    return { ok: false, error: check.error ?? 'Invalid email or password.' };
  }

  const users = await readUsers();
  const found = users.find((u) => u.email.toLowerCase() === check.cleanEmail);
  if (!found) {
    return { ok: false, error: 'Incorrect email or password.' };
  }
  if (!found.passwordHash && found.authProvider === 'google') {
    return {
      ok: false,
      error: 'This email uses Google Sign-In. Click "Continue with Google" above.',
    };
  }
  if (!verifyPassword(password, found.passwordHash, found.passwordSalt)) {
    return { ok: false, error: 'Incorrect email or password.' };
  }

  const publicUser = toPublicUser(found);
  const token = signSessionToken(publicUser);
  return { ok: true, user: publicUser, token };
}

export async function loginOrCreateGoogleUser(
  email: string,
  name: string
): Promise<{ ok: true; user: PublicUser; token: string } | { ok: false; error: string }> {
  const cleanEmail = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { ok: false, error: 'Google account did not provide a valid email address.' };
  }

  const cleanName = name.trim() || cleanEmail.split('@')[0] || 'Google User';
  const users = await readUsers();
  const existing = users.find((u) => u.email.toLowerCase() === cleanEmail);

  if (existing) {
    const publicUser = toPublicUser(existing);
    const token = signSessionToken(publicUser);
    return { ok: true, user: publicUser, token };
  }

  const newUser: StoredUser = {
    id: randomUUID(),
    name: cleanName,
    email: cleanEmail,
    passwordHash: '',
    passwordSalt: '',
    authProvider: 'google',
    createdAt: new Date().toISOString(),
  };

  await writeUsers([...users, newUser]);
  const publicUser = toPublicUser(newUser);
  const token = signSessionToken(publicUser);
  return { ok: true, user: publicUser, token };
}
