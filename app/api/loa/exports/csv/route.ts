// app/api/loa/exports/csv/route.ts
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const id = searchParams.get('applicationId') || ''
  const app = await prisma.loanApplication.findUnique({
    where: { id },
    include: { borrower: true, documents: true, conditions: true, scenarios: true }
  })
  if (!app) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  const rows = [
    ['ApplicationID','Borrower','Email','Purpose','PropertyType','Occupancy','Status','Milestone'],
    [app.id, `${app.borrower.firstName} ${app.borrower.lastName}`, app.borrower.email, app.loanPurpose, app.propertyType, app.occupancy, app.status, app.milestone]
  ]
  const csv = rows.map(r=>r.map(v=>`"${String(v).replace('"','""')}"`).join(',')).join('\n')
  return new NextResponse(csv, { headers: { 'Content-Type': 'text/csv', 'Content-Disposition': `attachment; filename="loan_${app.id}.csv"` } })
}
