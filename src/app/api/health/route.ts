import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: 'HavenMIND API',
    time: new Date().toISOString(),
    env: {
      node: process.version,
      hasFRED: Boolean(process.env.FRED_API_KEY),
      hasCensus: Boolean(process.env.CENSUS_API_KEY),
    }
  })
}