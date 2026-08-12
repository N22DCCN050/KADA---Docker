import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { redis } from '@/lib/redis';
import { s3Client, bucketName } from '@/lib/minio';
import { DeleteObjectCommand } from '@aws-sdk/client-s3';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const document = await prisma.document.findUnique({
      where: { id: params.id },
      include: { user: true },
    });

    if (!document) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    }

    return NextResponse.json({ data: document });
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Failed to fetch document', details: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const document = await prisma.document.findUnique({
      where: { id: params.id },
    });

    if (!document) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    }

    // 1. Delete file from MinIO S3
    try {
      await s3Client.send(
        new DeleteObjectCommand({
          Bucket: bucketName,
          Key: document.storageKey,
        })
      );
    } catch (s3Err) {
      console.warn('Failed to delete file from MinIO:', s3Err);
    }

    // 2. Delete metadata from Postgres DB
    await prisma.document.delete({
      where: { id: params.id },
    });

    // 3. Invalidate Redis caches
    try {
      await redis.del(`documents:user:${document.userId}`);
      await redis.del('documents:all');
    } catch (cacheErr) {
      console.warn('Redis cache invalidation warning:', cacheErr);
    }

    return NextResponse.json({ message: 'Document deleted successfully' });
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Failed to delete document', details: error.message },
      { status: 500 }
    );
  }
}
