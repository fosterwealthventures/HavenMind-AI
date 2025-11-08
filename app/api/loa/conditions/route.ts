// app/api/loa/conditions/route.ts
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { sendEmail } from '@/lib/vendors/email'
import { sendSMS } from '@/lib/vendors/sms'

export async function POST(req: Request) {
  const body = await req.json()
  const cond = await prisma.condition.create({
    data: {
      applicationId: body.applicationId,
      title: body.title,
      detail: body.detail,
      requestedBy: body.requestedBy || 'loa@havenmind.ai'
    }
  })

  await prisma.activity.create({ data: { type: 'added_condition', applicationId: body.applicationId, note: cond.title }})

  try {
    const app = await prisma.loanApplication.findUnique({ where: { id: body.applicationId }, include: { borrower: true }})
    if (app?.borrower?.email) await sendEmail(app.borrower.email, 'New Loan Condition', `A new condition was added: ${cond.title}`)
    if (app?.borrower?.phone) await sendSMS(app.borrower.phone, `HavenMIND: New loan condition - ${cond.title}`)
  } catch {}

  return NextResponse.json(cond, { status: 201 })
}
