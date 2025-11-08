import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

interface FinancePrepareRequest {
  dealEvaluationId?: string
  buyerProfile?: {
    userId: string
    annualIncome: number
    monthlyDebts: number
    creditScore: number
    downPayment: number
    targetLoanAmount: number
    propertyAddress?: string
    propertyValue?: number
  }
}

interface FinancePrepareResponse {
  success: boolean
  data?: {
    loan: {
      id: string
      loanAmount: number
      loanProduct: string
      interestRate: number
      loanTerm: number
      downPayment: number
      status: string
      estimatedMonthlyPayment: number
    }
    productFit: {
      recommendedProducts: Array<{
        product: string
        fitScore: number
        reasons: string[]
        estimatedRate: number
      }>
      bestFit: string
    }
    milestones: Array<{
      id: string
      name: string
      description: string
      state: string
      dueAt?: string
      order: number
    }>
    initialConditions: Array<{
      id: string
      title: string
      description: string
      category: string
      status: string
      priority: 'high' | 'medium' | 'low'
    }>
    nextSteps: string[]
    estimatedTimeline: {
      preQual: number
      disclosures: number
      underwriting: number
      closing: number
    }
  }
  error?: string
}

export async function POST(request: NextRequest) {
  try {
    const body: FinancePrepareRequest = await request.json()
    
    // Validate request
    if (!body.dealEvaluationId && !body.buyerProfile) {
      return NextResponse.json({
        success: false,
        error: 'Either dealEvaluationId or buyerProfile is required'
      }, { status: 400 })
    }

    let loanData, userProfile, propertyInfo

    // Get data from deal evaluation if provided
    if (body.dealEvaluationId) {
      const dealEvaluation = await db.dealEvaluation.findUnique({
        where: { id: body.dealEvaluationId },
        include: {
          user: true,
          property: true
        }
      })

      if (!dealEvaluation) {
        return NextResponse.json({
          success: false,
          error: 'Deal evaluation not found'
        }, { status: 404 })
      }

      loanData = {
        loanAmount: dealEvaluation.purchasePrice - dealEvaluation.downPayment,
        downPayment: dealEvaluation.downPayment,
        propertyValue: dealEvaluation.purchasePrice,
        interestRate: dealEvaluation.interestRate,
        loanTerm: dealEvaluation.loanTerm
      }

      userProfile = {
        userId: dealEvaluation.userId,
        annualIncome: dealEvaluation.user.annualIncome || 100000,
        monthlyDebts: dealEvaluation.user.monthlyDebt || 500,
        creditScore: dealEvaluation.user.creditScore || 700
      }

      propertyInfo = {
        propertyAddress: dealEvaluation.property.address,
        propertyValue: dealEvaluation.purchasePrice
      }
    } else if (body.buyerProfile) {
      // Use provided buyer profile
      userProfile = body.buyerProfile
      loanData = {
        loanAmount: body.buyerProfile.targetLoanAmount,
        downPayment: body.buyerProfile.downPayment,
        propertyValue: body.buyerProfile.propertyValue || body.buyerProfile.targetLoanAmount + body.buyerProfile.downPayment,
        interestRate: 6.5, // Default rate
        loanTerm: 30 // Default term
      }
      propertyInfo = {
        propertyAddress: body.buyerProfile.propertyAddress || 'TBD',
        propertyValue: body.buyerProfile.propertyValue || body.buyerProfile.targetLoanAmount + body.buyerProfile.downPayment
      }
    }

    // Calculate product fit
    const productFit = calculateProductFit(userProfile, loanData)

    // Create loan application
    const loan = await db.loan.create({
      data: {
        userId: userProfile.userId,
        propertyId: propertyInfo.propertyAddress ? await getPropertyId(propertyInfo.propertyAddress) : null,
        loanAmount: loanData.loanAmount,
        loanProduct: productFit.bestFit,
        status: 'PRE_QUAL',
        interestRate: productFit.recommendedProducts.find(p => p.product === productFit.bestFit)?.estimatedRate || 6.5,
        loanTerm: loanData.loanTerm,
        downPayment: loanData.downPayment,
        monthlyPayment: calculateMonthlyPayment(loanData.loanAmount, loanData.interestRate, loanData.loanTerm),
        closingCosts: loanData.loanAmount * 0.03, // Estimate 3% closing costs
        creditScore: userProfile.creditScore,
        dti: calculateDTI(userProfile.annualIncome, userProfile.monthlyDebts, loanData.loanAmount, loanData.interestRate, loanData.loanTerm),
        ltv: (loanData.loanAmount / propertyInfo.propertyValue) * 100
      }
    })

    // Create initial milestones
    const milestones = await createLoanMilestones(loan.id)

    // Create initial conditions
    const initialConditions = await createInitialConditions(loan.id, userProfile, productFit.bestFit)

    // Calculate estimated timeline
    const estimatedTimeline = calculateTimeline(productFit.bestFit, userProfile.creditScore)

    const response: FinancePrepareResponse = {
      success: true,
      data: {
        loan: {
          id: loan.id,
          loanAmount: loan.loanAmount,
          loanProduct: loan.loanProduct,
          interestRate: loan.interestRate,
          loanTerm: loan.loanTerm,
          downPayment: loan.downPayment,
          status: loan.status,
          estimatedMonthlyPayment: loan.monthlyPayment || 0
        },
        productFit,
        milestones: milestones.map(m => ({
          id: m.id,
          name: m.name,
          description: m.description,
          state: m.state,
          dueAt: m.dueAt?.toISOString(),
          order: m.order
        })),
        initialConditions: initialConditions.map(c => ({
          id: c.id,
          title: c.title,
          description: c.description,
          category: c.category,
          status: c.status,
          priority: c.title.includes('Credit') || c.title.includes('Income') ? 'high' : 'medium'
        })),
        nextSteps: generateNextSteps(loan.status, productFit.bestFit),
        estimatedTimeline
      }
    }

    return NextResponse.json(response)

  } catch (error) {
    console.error('Error in finance prepare:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    }, { status: 500 })
  }
}

async function getPropertyId(address: string): Promise<string> {
  // Try to find existing property or create new one
  let property = await db.property.findFirst({
    where: { address: { contains: address, mode: 'insensitive' } }
  })

  if (!property) {
    // Create a basic property record
    property = await db.property.create({
      data: {
        address: address,
        city: 'Unknown',
        state: 'Unknown',
        zipCode: '00000',
        propertyType: 'SINGLE_FAMILY',
        listPrice: 0
      }
    })
  }

  return property.id
}

function calculateProductFit(profile: any, loanData: any) {
  const products = [
    {
      product: 'CONVENTIONAL',
      minCreditScore: 620,
      maxDTI: 45,
      minDownPayment: 5,
      baseRate: 6.5
    },
    {
      product: 'FHA',
      minCreditScore: 580,
      maxDTI: 50,
      minDownPayment: 3.5,
      baseRate: 6.75
    },
    {
      product: 'VA',
      minCreditScore: 620,
      maxDTI: 41,
      minDownPayment: 0,
      baseRate: 6.25
    },
    {
      product: 'USDA',
      minCreditScore: 640,
      maxDTI: 41,
      minDownPayment: 0,
      baseRate: 6.5
    },
    {
      product: 'DSCR',
      minCreditScore: 660,
      maxDTI: 45,
      minDownPayment: 20,
      baseRate: 7.0
    }
  ]

  const monthlyPayment = calculateMonthlyPayment(loanData.loanAmount, loanData.interestRate, loanData.loanTerm)
  const dti = calculateDTI(profile.annualIncome, profile.monthlyDebts, loanData.loanAmount, loanData.interestRate, loanData.loanTerm)
  const ltv = (loanData.loanAmount / loanData.propertyValue) * 100
  const downPaymentPercent = (loanData.downPayment / loanData.propertyValue) * 100

  const recommendedProducts = products.map(product => {
    let fitScore = 100
    
    // Credit score fit
    if (profile.creditScore < product.minCreditScore) {
      fitScore -= 50
    } else if (profile.creditScore < product.minCreditScore + 40) {
      fitScore -= 20
    }

    // DTI fit
    if (dti > product.maxDTI) {
      fitScore -= 40
    } else if (dti > product.maxDTI - 5) {
      fitScore -= 15
    }

    // Down payment fit
    if (downPaymentPercent < product.minDownPayment) {
      fitScore -= 60
    } else if (downPaymentPercent < product.minDownPayment + 5) {
      fitScore -= 20
    }

    // LTV considerations
    if (ltv > 95) {
      fitScore -= 30
    } else if (ltv > 90) {
      fitScore -= 15
    }

    const reasons = []
    if (profile.creditScore >= product.minCreditScore) {
      reasons.push(`Credit score ${profile.creditScore} meets minimum ${product.minCreditScore}`)
    }
    if (dti <= product.maxDTI) {
      reasons.push(`DTI ${dti.toFixed(1)}% within limit ${product.maxDTI}%`)
    }
    if (downPaymentPercent >= product.minDownPayment) {
      reasons.push(`Down payment ${downPaymentPercent.toFixed(1)}% meets minimum ${product.minDownPayment}%`)
    }

    // Rate adjustments based on risk factors
    let estimatedRate = product.baseRate
    if (profile.creditScore < 700) estimatedRate += 0.25
    if (ltv > 80) estimatedRate += 0.25
    if (dti > 40) estimatedRate += 0.25

    return {
      product: product.product,
      fitScore: Math.max(0, fitScore),
      reasons,
      estimatedRate: Math.round(estimatedRate * 100) / 100
    }
  })

  const bestFit = recommendedProducts.reduce((best, current) => 
    current.fitScore > best.fitScore ? current : best
  ).product

  return {
    recommendedProducts: recommendedProducts.sort((a, b) => b.fitScore - a.fitScore),
    bestFit
  }
}

function calculateMonthlyPayment(loanAmount: number, interestRate: number, loanTerm: number): number {
  const monthlyRate = interestRate / 100 / 12
  const numPayments = loanTerm * 12
  
  return loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, numPayments)) / 
         (Math.pow(1 + monthlyRate, numPayments) - 1)
}

function calculateDTI(annualIncome: number, monthlyDebts: number, loanAmount: number, interestRate: number, loanTerm: number): number {
  const monthlyIncome = annualIncome / 12
  const monthlyPayment = calculateMonthlyPayment(loanAmount, interestRate, loanTerm)
  const totalMonthlyDebts = monthlyDebts + monthlyPayment
  
  return (totalMonthlyDebts / monthlyIncome) * 100
}

async function createLoanMilestones(loanId: string) {
  const milestoneData = [
    {
      name: 'Pre-Qualification',
      description: 'Initial loan assessment and pre-qualification',
      state: 'COMPLETED',
      order: 1,
      completedAt: new Date()
    },
    {
      name: 'Disclosures Acknowledged',
      description: 'Loan disclosures reviewed and signed by borrower',
      state: 'PENDING',
      order: 2,
      dueAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) // 3 days
    },
    {
      name: 'Documents Submitted',
      description: 'All required documents uploaded and reviewed',
      state: 'PENDING',
      order: 3,
      dueAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
    },
    {
      name: 'Underwriting Submitted',
      description: 'Application submitted to underwriting department',
      state: 'PENDING',
      order: 4,
      dueAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) // 14 days
    },
    {
      name: 'Conditional Approval',
      description: 'Loan approved with specific conditions',
      state: 'PENDING',
      order: 5,
      dueAt: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000) // 21 days
    },
    {
      name: 'Clear to Close',
      description: 'All conditions satisfied, ready for closing',
      state: 'PENDING',
      order: 6,
      dueAt: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000) // 28 days
    },
    {
      name: 'Funded',
      description: 'Loan funded and transaction closed',
      state: 'PENDING',
      order: 7,
      dueAt: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000) // 35 days
    }
  ]

  return await Promise.all(
    milestoneData.map(data => 
      db.milestone.create({
        data: {
          loanId,
          ...data
        }
      })
    )
  )
}

async function createInitialConditions(loanId: string, profile: any, loanProduct: string) {
  const conditions = [
    {
      title: 'Verification of Employment',
      description: 'Current employment verification and income documentation required',
      category: 'Employment',
      status: 'PENDING'
    },
    {
      title: 'Credit Report Review',
      description: 'Comprehensive credit analysis and score verification',
      category: 'Credit',
      status: 'PENDING'
    },
    {
      title: 'Property Appraisal',
      description: 'Professional property appraisal to confirm value',
      category: 'Property',
      status: 'PENDING'
    },
    {
      title: 'Title Search and Insurance',
      description: 'Clear title search and title insurance commitment',
      category: 'Title',
      status: 'PENDING'
    },
    {
      title: 'Proof of Funds',
      description: 'Verification of down payment and closing cost funds',
      category: 'Financial',
      status: 'PENDING'
    }
  ]

  // Add product-specific conditions
  if (loanProduct === 'FHA') {
    conditions.push({
      title: 'FHA Case Number',
      description: 'FHA case number assignment and requirements',
      category: 'Compliance',
      status: 'PENDING'
    })
  }

  if (loanProduct === 'VA') {
    conditions.push({
      title: 'Certificate of Eligibility',
      description: 'VA Certificate of Eligibility required',
      category: 'Compliance',
      status: 'PENDING'
    })
  }

  return await Promise.all(
    conditions.map(condition => 
      db.condition.create({
        data: {
          loanId,
          ...condition
        }
      })
    )
  )
}

function calculateTimeline(loanProduct: string, creditScore: number) {
  const baseTimeline = {
    preQual: 1,
    disclosures: 3,
    underwriting: 7,
    closing: 14
  }

  // Adjust based on product complexity
  if (loanProduct === 'FHA' || loanProduct === 'VA') {
    baseTimeline.underwriting += 3
    baseTimeline.closing += 2
  }

  // Adjust based on credit profile
  if (creditScore < 680) {
    baseTimeline.underwriting += 2
    baseTimeline.closing += 1
  }

  return baseTimeline
}

function generateNextSteps(status: string, loanProduct: string): string[] {
  const commonSteps = [
    'Complete loan application with personal and financial information',
    'Gather required documentation (pay stubs, tax returns, bank statements)',
    'Review and sign loan disclosures'
  ]

  const productSpecificSteps = {
    'FHA': ['Complete FHA specific forms and requirements'],
    'VA': ['Obtain VA Certificate of Eligibility'],
    'USDA': ['Verify property eligibility for USDA financing'],
    'CONVENTIONAL': ['Prepare for potential private mortgage insurance if LTV > 80%'],
    'DSCR': ['Provide rental income documentation and property financials']
  }

  return [...commonSteps, ...(productSpecificSteps[loanProduct as keyof typeof productSpecificSteps] || [])]
}