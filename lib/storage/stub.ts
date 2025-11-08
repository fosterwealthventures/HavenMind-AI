// lib/storage/stub.ts
export async function getPresignedUploadUrlStub(key: string) {
  const url = `https://example-storage.local/upload/${encodeURIComponent(key)}`
  return { url, method: 'PUT', fields: { 'x-amz-meta-stub': 'true' }, expiresIn: 900, provider: 'stub' }
}
