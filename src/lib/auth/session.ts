import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/connect';
import { SessionModel, UserModel } from '@/lib/db/models';
import type { UserRole } from '@/lib/types';

export const SESSION_COOKIE_NAME = 'gm_session';

export interface ActiveSession {
  sessionId: string;
  userId: string;
  email: string;
  name: string;
  role: UserRole;
  expiresAt: string;
}

export function hashSessionToken(rawToken: string): string {
  const pepper = process.env.SESSION_SECRET || '';
  return crypto.createHash('sha256').update(`${pepper}:${rawToken}`).digest('hex');
}

export function generateSessionToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

function getSessionTtlMs(): number {
  const hours = Number(process.env.SESSION_TTL_HOURS || '168');
  const safeHours = Number.isFinite(hours) && hours > 0 ? Math.min(hours, 720) : 168;
  return safeHours * 60 * 60 * 1000;
}

export async function createSession(params: {
  userId: string;
  role: UserRole;
  userAgent?: string;
}): Promise<{ rawToken: string; expiresAt: Date }> {
  const conn = await connectToDatabase();
  if (!conn) {
    throw new Error('Database not configured.');
  }

  const rawToken = generateSessionToken();
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + getSessionTtlMs());

  await SessionModel.create({
    tokenHash,
    userId: params.userId,
    role: params.role,
    userAgent: (params.userAgent ?? '').slice(0, 300),
    expiresAt,
  });

  return { rawToken, expiresAt };
}

export function attachSessionCookie(res: NextResponse, rawToken: string, expiresAt: Date): void {
  res.cookies.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: expiresAt,
  });
}

export function clearSessionCookie(res: NextResponse): void {
  res.cookies.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
}

export async function getSessionFromToken(rawToken: string | undefined): Promise<ActiveSession | null> {
  if (!rawToken || rawToken.length < 32) return null;

  const conn = await connectToDatabase();
  if (!conn) return null;

  const tokenHash = hashSessionToken(rawToken);
  const session = await SessionModel.findOne({
    tokenHash,
    expiresAt: { $gt: new Date() },
  }).lean();

  if (!session) return null;

  const user = await UserModel.findById(session.userId)
    .select('_id email name role active')
    .lean();

  if (!user || !user.active) return null;

  return {
    sessionId: String(session._id),
    userId: String(user._id),
    email: user.email,
    name: user.name,
    role: user.role as UserRole,
    expiresAt: new Date(session.expiresAt).toISOString(),
  };
}

export async function getCurrentSession(): Promise<ActiveSession | null> {
  try {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    return await getSessionFromToken(rawToken);
  } catch {
    return null;
  }
}

export async function destroySessionByToken(rawToken: string | undefined): Promise<void> {
  if (!rawToken) return;
  const conn = await connectToDatabase();
  if (!conn) return;
  await SessionModel.deleteOne({ tokenHash: hashSessionToken(rawToken) });
}

export type SessionGuardResult =
  | { ok: true; session: ActiveSession }
  | { ok: false; response: NextResponse };

export async function requireSession(
  allowedRoles: UserRole[] = ['admin', 'editor']
): Promise<SessionGuardResult> {
  const session = await getCurrentSession();
  if (!session) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Authentication required. Please sign in.' },
        { status: 401 }
      ),
    };
  }
  if (!allowedRoles.includes(session.role)) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Insufficient permissions for this action.' },
        { status: 403 }
      ),
    };
  }
  return { ok: true, session };
}
