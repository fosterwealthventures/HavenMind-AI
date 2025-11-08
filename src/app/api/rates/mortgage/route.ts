import { NextResponse } from 'next/server'

// 30-Year Fixed Mortgage Rate via FRED MORTGAGE30US (requires FRED_API_KEY; free)
// Falls back to a static rate if no key provided
export async function GET() {
  const fredKey = process.env.FRED_API_KEY;
  try {
    if (fredKey) {
      const series = 'MORTGAGE30US';
      const url = `https://api.stlouisfed.org/fred/series/observations?series_id=${series}&api_key=${fredKey}&file_type=json&observation_start=2023-01-01`;
      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) throw new Error('FRED API error');
      const json = await res.json();
      const obs = json?.observations || [];
      const last = obs[obs.length - 1];
      const rate = last ? Number(last.value) : null;
      return NextResponse.json({ ok: true, series, rate, last_date: last?.date });
    }
    return NextResponse.json({ ok: true, series: 'MORTGAGE30US', rate: 6.9, source: 'static-fallback' });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e.message }, { status: 500 });
  }
}