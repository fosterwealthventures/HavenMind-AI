// lib/storage/s3.ts
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
const s3 = new S3Client({ region: process.env.STORAGE_REGION, credentials: { accessKeyId: process.env.STORAGE_KEY_ID || '', secretAccessKey: process.env.STORAGE_KEY_SECRET || '' } })
export async function getPresignedUploadUrlS3(key: string) {
  const bucket = process.env.STORAGE_BUCKET || ''
  const cmd = new PutObjectCommand({ Bucket: bucket, Key: key })
  const url = await getSignedUrl(s3, cmd, { expiresIn: 900 })
  return { url, method: 'PUT', fields: {}, expiresIn: 900, provider: 's3' }
}
