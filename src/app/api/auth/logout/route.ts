import { NextRequest, NextResponse } from 'next/server';
import {
  clearSessionCookie,
  destroySessionByToken,
  SESSION_COOKIE_NAME,
} from '@/lib/auth/session';

export async function POST(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  await destroySessionByToken(token);
  const res = NextResponse.json({ ok: true });
  clearSessionCookie(res);
  return res;
}
