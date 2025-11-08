// lib/storage/index.ts
import { getPresignedUploadUrlS3 } from './s3'
import { getPresignedUploadUrlGCS } from './gcs'
import { getPresignedUploadUrlStub } from './stub'
export async function getPresignedUploadUrl(key: string) {
  const provider = process.env.STORAGE_PROVIDER || 'stub'
  if (provider === 's3') return getPresignedUploadUrlS3(key)
  if (provider === 'gcs') return getPresignedUploadUrlGCS(key)
  return getPresignedUploadUrlStub(key)
}
