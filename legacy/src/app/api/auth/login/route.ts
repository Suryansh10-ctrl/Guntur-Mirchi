import { NextRequest, NextResponse } from 'next/server';
import { loginSchema } from '@/lib/validation/schemas';
import { verifyPassword } from '@/lib/auth/password';
import { attachSessionCookie, createSession } from '@/lib/auth/session';
import { checkRateLimit, extractClientIp, hashClientKey } from '@/lib/auth/rate-limit';
import { connectToDatabase, isDbConfigured } from '@/lib/db/connect';
import { UserModel } from '@/lib/db/models';
import type { UserRole } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.json().catch(() => null);
    const parsed = loginSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Enter a valid email and password.' },
        { status: 400 }
      );
    }

    const ipHash = hashClientKey(extractClientIp(req.headers));
    const rl = await checkRateLimit({
      namespace: 'admin_login',
      identifier: ipHash,
      limit: 10,
      windowMs: 15 * 60 * 1000,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: 'Too many sign-in attempts. Please wait 15 minutes.' },
        { status: 429 }
      );
    }

    if (!isDbConfigured()) {
      return NextResponse.json(
        { error: 'Database is not configured. Set MONGODB_URI and seed an admin user.' },
        { status: 503 }
      );
    }

    await connectToDatabase();
    const user = await UserModel.findOne({ email: parsed.data.email }).lean();
    if (!user || !user.active) {
      return NextResponse.json({ error: 'Invalid credentials.' }, { status: 401 });
    }

    const valid = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: 'Invalid credentials.' }, { status: 401 });
    }

    await UserModel.updateOne({ _id: user._id }, { $set: { lastLoginAt: new Date() } });

    const { rawToken, expiresAt } = await createSession({
      userId: String(user._id),
      role: user.role as UserRole,
      userAgent: req.headers.get('user-agent') ?? '',
    });

    const response = NextResponse.json({
      ok: true,
      user: {
        id: String(user._id),
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
    attachSessionCookie(response, rawToken, expiresAt);
    return response;
  } catch (err) {
    console.error('[api/auth/login]', err);
    return NextResponse.json({ error: 'Sign-in failed.' }, { status: 500 });
  }
}
