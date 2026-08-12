import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { redis } from '@/lib/redis';

export const dynamic = 'force-dynamic';

const USER_CACHE_KEY = 'users:all';
const CACHE_TTL = 60; // 60 seconds

export async function GET() {
  try {
    // 1. Try fetching from Redis cache
    let cachedUsers = null;
    try {
      cachedUsers = await redis.get(USER_CACHE_KEY);
    } catch (cacheErr) {
      console.warn('Redis cache lookup warning:', cacheErr);
    }

    if (cachedUsers) {
      return NextResponse.json({
        source: 'redis-cache',
        data: JSON.parse(cachedUsers),
      });
    }

    // 2. Fetch from Postgres DB via Prisma
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { documents: true },
        },
      },
    });

    // 3. Cache result in Redis
    try {
      await redis.set(USER_CACHE_KEY, JSON.stringify(users), 'EX', CACHE_TTL);
    } catch (cacheErr) {
      console.warn('Redis cache set warning:', cacheErr);
    }

    return NextResponse.json({
      source: 'postgres-db',
      data: users,
    });
  } catch (error: any) {
    console.error('GET /api/users error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch users', details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, role } = body;

    if (!name || !email) {
      return NextResponse.json(
        { error: 'Name and email are required fields.' },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: 'User with this email already exists.' },
        { status: 409 }
      );
    }

    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        role: role || 'user',
      },
    });

    // Invalidate Redis cache
    try {
      await redis.del(USER_CACHE_KEY);
    } catch (cacheErr) {
      console.warn('Redis cache invalidation warning:', cacheErr);
    }

    return NextResponse.json(
      {
        message: 'User created successfully',
        data: newUser,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('POST /api/users error:', error);
    return NextResponse.json(
      { error: 'Failed to create user', details: error.message },
      { status: 500 }
    );
  }
}
