import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { redis } from '@/lib/redis';

export const dynamic = 'force-dynamic';

export async function GET() {
  let postgresStatus = 'down';
  let redisStatus = 'down';

  try {
    await prisma.$queryRaw`SELECT 1`;
    postgresStatus = 'up';
  } catch (err) {
    console.error('Postgres health check failed:', err);
  }

  try {
    const ping = await redis.ping();
    if (ping === 'PONG') redisStatus = 'up';
  } catch (err) {
    console.error('Redis health check failed:', err);
  }

  const isHealthy = postgresStatus === 'up' && redisStatus === 'up';

  return NextResponse.json(
    {
      status: isHealthy ? 'ok' : 'degraded',
      services: {
        postgres: postgresStatus,
        redis: redisStatus,
      },
      timestamp: new Date().toISOString(),
    },
    { status: isHealthy ? 200 : 500 }
  );
}
