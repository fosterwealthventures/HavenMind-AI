import { NextResponse } from 'next/server'

// Simple ZIP-based rental optimizer using US Census ACS as a proxy (median gross rent)
// Requires optional CENSUS_API_KEY (free) else falls back to static example
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const zip = searchParams.get('zip') || '28205';
  const year = process.env.CENSUS_ACS_YEAR || '2022';
  const key = process.env.CENSUS_API_KEY;

  try {
    let data: any = null;
    if (key) {
      // ACS 5-year: table B25064 (Median Gross Rent). Geography: ZCTA5 (ZIP Code Tabulation Area)
      const url = `https://api.census.gov/data/${year}/acs/acs5?get=NAME,B25064_001E&for=zip%20code%20tabulation%20area:${zip}&key=${key}`;
      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) throw new Error('Census API error');
      const json = await res.json();
      // json[0] is header; json[1] is data row
      if (json && json[1] && json[1][1]) {
        const medianGrossRent = Number(json[1][1]);
        data = { zip, medianGrossRent, source: 'US Census ACS5 B25064', year };
      }
    }

    if (!data) {
      data = { zip, medianGrossRent: 1450, note: 'fallback', source: 'static-sample' };
    }

    // naive optimizer range
    const range = {
      low: Math.round(data.medianGrossRent * 0.9),
      mid: Math.round(data.medianGrossRent * 1.0),
      high: Math.round(data.medianGrossRent * 1.1),
    };

    return NextResponse.json({ ok: true, zip, range, meta: data });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e.message }, { status: 500 });
  }
}