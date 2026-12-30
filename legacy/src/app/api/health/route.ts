import { NextResponse } from 'next/server';
import { isDbConfigured } from '@/lib/db/connect';

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    service: 'guntur-mirchi',
    dbConfigured: isDbConfigured(),
    timestamp: new Date().toISOString(),
  });
}
