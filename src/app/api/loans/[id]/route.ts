import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

interface LoanResponse {
  success: boolean
  data?: {
    loan: {
      id: string
      loanAmount: number
      loanProduct: string
      status: string
      interestRate: number
      loanTerm: number
      downPayment: number
      monthlyPayment: number
      closingCosts: number
      creditScore: number
      dti: number
      ltv: number
      createdAt: string
      updatedAt: string
      closedAt?: string
    }
    borrower: {
      id: string
      name: string
      email: string
      phone?: string
      creditScore: number
      annualIncome?: number
      monthlyDebts?: number
    }
    property: {
      id: string
      address: string
      city: string
      state: string
      zipCode: string
      propertyType: string
      estimatedValue?: number
    }
    progress: {
      completedMilestones: number
      totalMilestones: number
      satisfiedConditions: number
      totalConditions: number
      percentage: number
    }
    summary: {
      daysActive: number
      estimatedClosingDate?: string
      nextMilestone?: string
      outstandingConditions: number
    }
  }
  error?: string
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const loanId = params.id
    
    if (!loanId) {
      return NextResponse.json({
        success: false,
        error: 'Loan ID is required'
      }, { status: 400 })
    }

    // Get loan with related data
    const loan = await db.loan.findUnique({
      where: { id: loanId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            creditScore: true,
            annualIncome: true,
            monthlyDebt: true
          }
        },
        property: {
          select: {
            id: true,
            address: true,
            city: true,
            state: true,
            zipCode: true,
            propertyType: true,
            estimatedValue: true
          }
        },
        milestones: {
          orderBy: { order: 'asc' }
        },
        conditions: {
          orderBy: { createdAt: 'asc' }
        },
        _count: {
          select: {
            milestones: true,
            conditions: true,
            documents: true
          }
        }
      }
    })

    if (!loan) {
      return NextResponse.json({
        success: false,
        error: 'Loan not found'
      }, { status: 404 })
    }

    // Calculate progress metrics
    const completedMilestones = loan.milestones.filter(m => m.state === 'COMPLETED').length
    const totalMilestones = loan.milestones.length
    const satisfiedConditions = loan.conditions.filter(c => c.status === 'SATISFIED').length
    const totalConditions = loan.conditions.length
    
    const progressPercentage = totalMilestones > 0 ? (completedMilestones / totalMilestones) * 100 : 0

    // Calculate summary metrics
    const createdAt = new Date(loan.createdAt)
    const daysActive = Math.floor((Date.now() - createdAt.getTime()) / (1000 * 60 * 60 * 24))
    
    // Find next milestone
    const nextMilestone = loan.milestones.find(m => m.state !== 'COMPLETED')
    
    // Estimate closing date based on current progress
    let estimatedClosingDate
    if (progressPercentage > 0 && progressPercentage < 100) {
      const remainingDays = Math.floor(daysActive * ((100 - progressPercentage) / progressPercentage))
      estimatedClosingDate = new Date(Date.now() + remainingDays * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    }

    const response: LoanResponse = {
      success: true,
      data: {
        loan: {
          id: loan.id,
          loanAmount: loan.loanAmount,
          loanProduct: loan.loanProduct,
          status: loan.status,
          interestRate: loan.interestRate,
          loanTerm: loan.loanTerm,
          downPayment: loan.downPayment,
          monthlyPayment: loan.monthlyPayment || 0,
          closingCosts: loan.closingCosts || 0,
          creditScore: loan.creditScore || 0,
          dti: loan.dti || 0,
          ltv: loan.ltv || 0,
          createdAt: loan.createdAt.toISOString(),
          updatedAt: loan.updatedAt.toISOString(),
          closedAt: loan.closedAt?.toISOString()
        },
        borrower: {
          id: loan.user.id,
          name: loan.user.name || 'Unknown',
          email: loan.user.email,
          phone: loan.user.phone,
          creditScore: loan.user.creditScore || 0,
          annualIncome: loan.user.annualIncome,
          monthlyDebts: loan.user.monthlyDebt
        },
        property: {
          id: loan.property?.id || '',
          address: loan.property?.address || 'TBD',
          city: loan.property?.city || 'Unknown',
          state: loan.property?.state || 'Unknown',
          zipCode: loan.property?.zipCode || '00000',
          propertyType: loan.property?.propertyType || 'UNKNOWN',
          estimatedValue: loan.property?.estimatedValue
        },
        progress: {
          completedMilestones,
          totalMilestones,
          satisfiedConditions,
          totalConditions,
          percentage: Math.round(progressPercentage)
        },
        summary: {
          daysActive,
          estimatedClosingDate,
          nextMilestone: nextMilestone?.name,
          outstandingConditions: totalConditions - satisfiedConditions
        }
      }
    }

    return NextResponse.json(response)

  } catch (error) {
    console.error('Error fetching loan:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    }, { status: 500 })
  }
}