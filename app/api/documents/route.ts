import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { redis } from '@/lib/redis';
import { s3Client, bucketName, ensureBucketExists } from '@/lib/minio';
import { PutObjectCommand } from '@aws-sdk/client-s3';
import { randomUUID } from 'crypto';

export const dynamic = 'force-dynamic';

const getDocCacheKey = (userId: string) => `documents:user:${userId}`;

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    const cacheKey = userId ? getDocCacheKey(userId) : 'documents:all';

    // 1. Check Redis Cache
    let cached = null;
    try {
      cached = await redis.get(cacheKey);
    } catch (err) {
      console.warn('Redis cache lookup warning:', err);
    }

    if (cached) {
      return NextResponse.json({
        source: 'redis-cache',
        data: JSON.parse(cached),
      });
    }

    // 2. Query Postgres DB
    const documents = await prisma.document.findMany({
      where: userId ? { userId } : undefined,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { name: true, email: true } },
      },
    });

    // 3. Cache result
    try {
      await redis.set(cacheKey, JSON.stringify(documents), 'EX', 60);
    } catch (err) {
      console.warn('Redis cache set warning:', err);
    }

    return NextResponse.json({
      source: 'postgres-db',
      data: documents,
    });
  } catch (error: any) {
    console.error('GET /api/documents error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch documents', details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const userId = formData.get('userId') as string;
    const file = formData.get('file') as File;

    if (!userId || !file) {
      return NextResponse.json(
        { error: 'userId and file are required fields.' },
        { status: 400 }
      );
    }

    // Ensure user exists
    const userExists = await prisma.user.findUnique({ where: { id: userId } });
    if (!userExists) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Make sure MinIO bucket exists
    await ensureBucketExists();

    const buffer = Buffer.from(await file.arrayBuffer());
    const fileExtension = file.name.includes('.') ? file.name.split('.').pop() : '';
    const storageKey = `${userId}/${randomUUID()}-${file.name}`;

    // Upload to MinIO S3
    await s3Client.send(
      new PutObjectCommand({
        Bucket: bucketName,
        Key: storageKey,
        Body: buffer,
        ContentType: file.type || 'application/octet-stream',
      })
    );

    // Save metadata in Postgres DB
    const document = await prisma.document.create({
      data: {
        userId,
        originalFilename: file.name,
        storageKey,
        mimeType: file.type || 'application/octet-stream',
        size: file.size,
      },
    });

    // Invalidate Redis caches
    try {
      await redis.del(getDocCacheKey(userId));
      await redis.del('documents:all');
    } catch (err) {
      console.warn('Redis cache invalidation warning:', err);
    }

    return NextResponse.json(
      {
        message: 'Document uploaded successfully',
        data: document,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('POST /api/documents error:', error);
    return NextResponse.json(
      { error: 'Failed to upload document', details: error.message },
      { status: 500 }
    );
  }
}

function uuid() {
  return Math.random().toString(36).substring(2, 9);
}
