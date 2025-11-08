export async function safeJson<T=any>(res: Response): Promise<T> {
  const text = await res.text();
  try { return JSON.parse(text) as T; } catch { throw new Error('Invalid JSON: ' + text.slice(0,200)); }
}