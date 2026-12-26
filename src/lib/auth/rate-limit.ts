import crypto from 'node:crypto';
import { connectToDatabase } from '@/lib/db/connect';
import { RateLimitBucketModel } from '@/lib/db/models';

const memoryBuckets = new Map<string, { count: number; resetAt: number }>();

export function hashClientKey(rawIp: string): string {
  const salt = process.env.SESSION_SECRET || 'guntur-mirchi-rl';
  return crypto.createHash('sha256').update(`${salt}:${rawIp}`).digest('hex').slice(0, 24);
}

export function extractClientIp(headers: Headers): string {
  const xff = headers.get('x-forwarded-for');
  if (xff) {
    const first = xff.split(',')[0]?.trim();
    if (first) return first;
  }
  return headers.get('x-real-ip')?.trim() || 'unknown';
}

export async function checkRateLimit(params: {
  namespace: string;
  identifier: string;
  limit: number;
  windowMs: number;
}): Promise<{ allowed: boolean; remaining: number; resetAt: Date }> {
  const key = `${params.namespace}:${params.identifier}`;
  const now = Date.now();
  const resetDate = new Date(now + params.windowMs);

  const conn = await connectToDatabase();
  if (conn) {
    try {
      const existing = await RateLimitBucketModel.findOne({ key }).lean();
      if (!existing || new Date(existing.resetAt).getTime() <= now) {
        await RateLimitBucketModel.findOneAndUpdate(
          { key },
          { $set: { count: 1, resetAt: resetDate } },
          { upsert: true }
        );
        return { allowed: true, remaining: Math.max(0, params.limit - 1), resetAt: resetDate };
      }

      if (existing.count >= params.limit) {
        return {
          allowed: false,
          remaining: 0,
          resetAt: new Date(existing.resetAt),
        };
      }

      const updated = await RateLimitBucketModel.findOneAndUpdate(
        { key },
        { $inc: { count: 1 } },
        { new: true }
      ).lean();

      const count = updated?.count ?? existing.count + 1;
      return {
        allowed: count <= params.limit,
        remaining: Math.max(0, params.limit - count),
        resetAt: new Date(existing.resetAt),
      };
    } catch {
      // Fall through to memory bucket on transient errors
    }
  }

  const current = memoryBuckets.get(key);
  if (!current || current.resetAt <= now) {
    memoryBuckets.set(key, { count: 1, resetAt: now + params.windowMs });
    return { allowed: true, remaining: Math.max(0, params.limit - 1), resetAt: resetDate };
  }
  current.count += 1;
  memoryBuckets.set(key, current);
  return {
    allowed: current.count <= params.limit,
    remaining: Math.max(0, params.limit - current.count),
    resetAt: new Date(current.resetAt),
  };
}
