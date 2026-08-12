import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { s3Client, bucketName } from '@/lib/minio';
import { GetObjectCommand } from '@aws-sdk/client-s3';

export async function GET(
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

    const s3Response = await s3Client.send(
      new GetObjectCommand({
        Bucket: bucketName,
        Key: document.storageKey,
      })
    );

    if (!s3Response.Body) {
      return NextResponse.json({ error: 'File body missing in S3' }, { status: 500 });
    }

    const bytes = await s3Response.Body.transformToByteArray();

    return new NextResponse(Buffer.from(bytes), {
      headers: {
        'Content-Type': document.mimeType || 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${encodeURIComponent(document.originalFilename)}"`,
        'Content-Length': document.size.toString(),
      },
    });
  } catch (error: any) {
    console.error('Download document error:', error);
    return NextResponse.json(
      { error: 'Failed to download document', details: error.message },
      { status: 500 }
    );
  }
}
