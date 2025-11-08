import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

interface DealAnalysisRequest {
  purchasePrice: number
  downPayment: number
  interestRate: number
  loanTerm: number
  monthlyRent: number
  vacancyRate: number
  operatingExpenses: number
  propertyTaxes: number
  insurance: number
  managementFee: number
  closingCosts: number
  propertyId?: string
  userId?: string
}

interface DealAnalysisResponse {
  success: boolean
  data?: {
    loanAmount: number
    monthlyPayment: number
    noi: number
    capRate: number
    cashOnCash: number
    dscr: number
    totalCashInvested: number
    annualCashFlow: number
    breakevenOccupancy: number
    irr?: number
    sensitivityAnalysis?: {
      downPaymentImpact: Array<{ percent: number; cashOnCash: number }>
      interestRateImpact: Array<{ rate: number; cashFlow: number }>
      rentImpact: Array<{ rentChange: number; noi: number }>
      expenseImpact: Array<{ expenseChange: number; cashFlow: number }>
    }
  }
  error?: string
}

export async function POST(request: NextRequest) {
  try {
    const body: DealAnalysisRequest = await request.json()
    
    // Validate required fields
    const requiredFields = [
      'purchasePrice', 'downPayment', 'interestRate', 'loanTerm',
      'monthlyRent', 'vacancyRate', 'operatingExpenses', 
      'propertyTaxes', 'insurance', 'managementFee', 'closingCosts'
    ]
    
    for (const field of requiredFields) {
      if (body[field as keyof DealAnalysisRequest] === undefined || body[field as keyof DealAnalysisRequest] === null) {
        return NextResponse.json({
          success: false,
          error: `Missing required field: ${field}`
        }, { status: 400 })
      }
    }

    // Calculate deal metrics
    const loanAmount = body.purchasePrice - body.downPayment
    const monthlyRate = body.interestRate / 100 / 12
    const numPayments = body.loanTerm * 12
    
    // Calculate monthly payment (P&I)
    const monthlyPayment = loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, numPayments)) / 
                         (Math.pow(1 + monthlyRate, numPayments) - 1)

    // Calculate NOI
    const grossScheduledIncome = body.monthlyRent * 12
    const vacancyLoss = grossScheduledIncome * (body.vacancyRate / 100)
    const grossOperatingIncome = grossScheduledIncome - vacancyLoss
    const totalOperatingExpenses = (body.operatingExpenses + body.propertyTaxes + 
                                  body.insurance + body.managementFee) * 12
    const noi = grossOperatingIncome - totalOperatingExpenses

    // Calculate cap rate
    const capRate = (noi / body.purchasePrice) * 100

    // Calculate cash flow and cash-on-cash
    const annualDebtService = monthlyPayment * 12
    const annualCashFlow = noi - annualDebtService
    const totalCashInvested = body.downPayment + body.closingCosts
    const cashOnCash = totalCashInvested > 0 ? (annualCashFlow / totalCashInvested) * 100 : 0

    // Calculate DSCR
    const dscr = annualDebtService > 0 ? noi / annualDebtService : 0

    // Calculate breakeven occupancy
    const totalExpenses = totalOperatingExpenses + annualDebtService
    const breakevenOccupancy = grossScheduledIncome > 0 ? (totalExpenses / grossScheduledIncome) * 100 : 0

    // Calculate IRR (simplified - assumes 5-year holding period)
    let irr = 0
    try {
      const initialInvestment = -(body.downPayment + body.closingCosts)
      const cashFlows = []
      for (let year = 1; year <= 5; year++) {
        cashFlows.push(annualCashFlow)
      }
      // Add sale proceeds (assume 3% appreciation)
      const saleProceeds = body.purchasePrice * Math.pow(1.03, 5) - loanAmount
      cashFlows[4] += saleProceeds
      
      // Simplified IRR calculation using Newton-Raphson method
      let guess = 0.1
      for (let i = 0; i < 20; i++) {
        let npv = initialInvestment
        let derivative = 0
        for (let j = 0; j < cashFlows.length; j++) {
          npv += cashFlows[j] / Math.pow(1 + guess, j + 1)
          derivative -= (j + 1) * cashFlows[j] / Math.pow(1 + guess, j + 2)
        }
        guess = guess - npv / derivative
        if (Math.abs(npv) < 0.01) break
      }
      irr = guess * 100
    } catch (error) {
      irr = 0
    }

    // Perform sensitivity analysis
    const sensitivityAnalysis = {
      downPaymentImpact: [10, 15, 20, 25, 30].map(percent => {
        const downPaymentAmount = (body.purchasePrice * percent) / 100
        const adjustedLoanAmount = body.purchasePrice - downPaymentAmount
        const adjustedTotalCashInvested = downPaymentAmount + body.closingCosts
        const adjustedCashOnCash = adjustedTotalCashInvested > 0 ? 
          (annualCashFlow / adjustedTotalCashInvested) * 100 : 0
        return { percent, cashOnCash: adjustedCashOnCash }
      }),
      interestRateImpact: [-1, -0.5, 0, 0.5, 1].map(rateAdjustment => {
        const adjustedRate = body.interestRate + rateAdjustment
        const adjustedMonthlyRate = adjustedRate / 100 / 12
        const adjustedMonthlyPayment = loanAmount * 
          (adjustedMonthlyRate * Math.pow(1 + adjustedMonthlyRate, numPayments)) / 
          (Math.pow(1 + adjustedMonthlyRate, numPayments) - 1)
        const adjustedAnnualDebtService = adjustedMonthlyPayment * 12
        const adjustedCashFlow = noi - adjustedAnnualDebtService
        return { rate: adjustedRate, cashFlow: adjustedCashFlow }
      }),
      rentImpact: [-20, -10, 0, 10, 20].map(rentChange => {
        const adjustedRent = body.monthlyRent * (1 + rentChange / 100)
        const adjustedGrossIncome = adjustedRent * 12
        const adjustedVacancyLoss = adjustedGrossIncome * (body.vacancyRate / 100)
        const adjustedGrossOperatingIncome = adjustedGrossIncome - adjustedVacancyLoss
        const adjustedNoi = adjustedGrossOperatingIncome - totalOperatingExpenses
        return { rentChange, noi: adjustedNoi }
      }),
      expenseImpact: [-20, -10, 0, 10, 20].map(expenseChange => {
        const expenseMultiplier = 1 + expenseChange / 100
        const adjustedTotalOperatingExpenses = totalOperatingExpenses * expenseMultiplier
        const adjustedNoi = grossOperatingIncome - adjustedTotalOperatingExpenses
        const adjustedCashFlow = adjustedNoi - annualDebtService
        return { expenseChange, cashFlow: adjustedCashFlow }
      })
    }

    // Save to database if user and property are provided
    let savedEvaluation = null
    if (body.userId && body.propertyId) {
      try {
        savedEvaluation = await db.dealEvaluation.create({
          data: {
            userId: body.userId,
            propertyId: body.propertyId,
            purchasePrice: body.purchasePrice,
            downPayment: body.downPayment,
            interestRate: body.interestRate,
            loanTerm: body.loanTerm,
            monthlyRent: body.monthlyRent,
            vacancyRate: body.vacancyRate,
            operatingExpenses: body.operatingExpenses,
            propertyTaxes: body.propertyTaxes,
            insurance: body.insurance,
            managementFee: body.managementFee,
            noi: noi,
            capRate: capRate,
            cashOnCash: cashOnCash,
            dscr: dscr,
            irr: irr,
            breakevenOccupancy: breakevenOccupancy,
            cashToClose: totalCashInvested,
            sensitivityData: JSON.stringify(sensitivityAnalysis)
          }
        })
      } catch (error) {
        console.error('Error saving deal evaluation:', error)
      }
    }

    const response: DealAnalysisResponse = {
      success: true,
      data: {
        loanAmount,
        monthlyPayment,
        noi,
        capRate,
        cashOnCash,
        dscr,
        totalCashInvested,
        annualCashFlow,
        breakevenOccupancy,
        irr,
        sensitivityAnalysis
      }
    }

    return NextResponse.json(response)

  } catch (error) {
    console.error('Error in deal analysis:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    }, { status: 500 })
  }
}