import { S3Client, CreateBucketCommand, HeadBucketCommand, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';

const endpoint = process.env.S3_ENDPOINT || 'http://minio:9000';
const accessKey = process.env.S3_ACCESS_KEY || 'minioadmin';
const secretKey = process.env.S3_SECRET_KEY || 'minioadmin';
const region = process.env.S3_REGION || 'us-east-1';

export const bucketName = process.env.S3_BUCKET || 'documents';

export const s3Client = new S3Client({
  endpoint,
  region,
  credentials: {
    accessKeyId: accessKey,
    secretAccessKey: secretKey,
  },
  forcePathStyle: true, // Necessary for MinIO
});

export async function ensureBucketExists() {
  try {
    await s3Client.send(new HeadBucketCommand({ Bucket: bucketName }));
  } catch (error) {
    try {
      await s3Client.send(new CreateBucketCommand({ Bucket: bucketName }));
      console.log(`MinIO bucket '${bucketName}' created successfully.`);
    } catch (createErr) {
      console.error(`Failed to create bucket '${bucketName}':`, createErr);
    }
  }
}
