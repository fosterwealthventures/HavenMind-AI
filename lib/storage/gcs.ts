// lib/storage/gcs.ts
import { getPresignedUploadUrlStub } from './stub'
export async function getPresignedUploadUrlGCS(key: string) {
  return getPresignedUploadUrlStub(key)
}
