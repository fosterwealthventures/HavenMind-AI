'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Slider } from '@/components/ui/slider'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Calculator, TrendingUp, DollarSign, Home, AlertTriangle } from 'lucide-react'

interface DealInputs {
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
}

interface DealOutputs {
  loanAmount: number
  monthlyPayment: number
  noi: number
  capRate: number
  cashOnCash: number
  dscr: number
  totalCashInvested: number
  annualCashFlow: number
  breakevenOccupancy: number
}

export default function DealAnalyzer() {
  const [inputs, setInputs] = useState<DealInputs>({
    purchasePrice: 500000,
    downPayment: 100000,
    interestRate: 6.5,
    loanTerm: 30,
    monthlyRent: 3500,
    vacancyRate: 5,
    operatingExpenses: 500,
    propertyTaxes: 400,
    insurance: 150,
    managementFee: 350,
    closingCosts: 15000
  })

  const [outputs, setOutputs] = useState<DealOutputs>({
    loanAmount: 0,
    monthlyPayment: 0,
    noi: 0,
    capRate: 0,
    cashOnCash: 0,
    dscr: 0,
    totalCashInvested: 0,
    annualCashFlow: 0,
    breakevenOccupancy: 0
  })

  const [sensitivityInputs, setSensitivityInputs] = useState({
    downPaymentPercent: 20,
    interestRateAdjustment: 0,
    rentAdjustment: 0,
    expenseAdjustment: 0
  })

  // Calculate deal metrics
  const calculateDeal = (inputs: DealInputs): DealOutputs => {
    const loanAmount = inputs.purchasePrice - inputs.downPayment
    const monthlyRate = inputs.interestRate / 100 / 12
    const numPayments = inputs.loanTerm * 12
    
    // Calculate monthly payment (P&I)
    const monthlyPayment = loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, numPayments)) / 
                         (Math.pow(1 + monthlyRate, numPayments) - 1)

    // Calculate NOI
    const grossScheduledIncome = inputs.monthlyRent * 12
    const vacancyLoss = grossScheduledIncome * (inputs.vacancyRate / 100)
    const grossOperatingIncome = grossScheduledIncome - vacancyLoss
    const totalOperatingExpenses = (inputs.operatingExpenses + inputs.propertyTaxes + 
                                  inputs.insurance + inputs.managementFee) * 12
    const noi = grossOperatingIncome - totalOperatingExpenses

    // Calculate cap rate
    const capRate = (noi / inputs.purchasePrice) * 100

    // Calculate cash flow and cash-on-cash
    const annualDebtService = monthlyPayment * 12
    const annualCashFlow = noi - annualDebtService
    const totalCashInvested = inputs.downPayment + inputs.closingCosts
    const cashOnCash = totalCashInvested > 0 ? (annualCashFlow / totalCashInvested) * 100 : 0

    // Calculate DSCR
    const dscr = annualDebtService > 0 ? noi / annualDebtService : 0

    // Calculate breakeven occupancy
    const totalExpenses = totalOperatingExpenses + annualDebtService
    const breakevenOccupancy = grossScheduledIncome > 0 ? (totalExpenses / grossScheduledIncome) * 100 : 0

    return {
      loanAmount,
      monthlyPayment,
      noi,
      capRate,
      cashOnCash,
      dscr,
      totalCashInvested,
      annualCashFlow,
      breakevenOccupancy
    }
  }

  // Apply sensitivity adjustments
  const applySensitivity = (baseInputs: DealInputs, sensitivity: typeof sensitivityInputs): DealInputs => {
    const adjustedInputs = { ...baseInputs }
    
    // Adjust down payment
    adjustedInputs.downPayment = (baseInputs.purchasePrice * sensitivity.downPaymentPercent) / 100
    
    // Adjust interest rate
    adjustedInputs.interestRate = baseInputs.interestRate + sensitivity.interestRateAdjustment
    
    // Adjust rent
    adjustedInputs.monthlyRent = baseInputs.monthlyRent * (1 + sensitivity.rentAdjustment / 100)
    
    // Adjust expenses
    const expenseMultiplier = 1 + sensitivity.expenseAdjustment / 100
    adjustedInputs.operatingExpenses = baseInputs.operatingExpenses * expenseMultiplier
    adjustedInputs.propertyTaxes = baseInputs.propertyTaxes * expenseMultiplier
    adjustedInputs.insurance = baseInputs.insurance * expenseMultiplier
    adjustedInputs.managementFee = baseInputs.managementFee * expenseMultiplier
    
    return adjustedInputs
  }

  // Recalculate when inputs change
  useEffect(() => {
    const adjustedInputs = applySensitivity(inputs, sensitivityInputs)
    const results = calculateDeal(adjustedInputs)
    setOutputs(results)
  }, [inputs, sensitivityInputs])

  const handleInputChange = (field: keyof DealInputs, value: number) => {
    setInputs(prev => ({ ...prev, [field]: value }))
  }

  const handleSensitivityChange = (field: keyof typeof sensitivityInputs, value: number[]) => {
    setSensitivityInputs(prev => ({ ...prev, [field]: value[0] }))
  }

  const getMetricColor = (value: number, thresholds: { good: number, warning: number }) => {
    if (value >= thresholds.good) return 'text-green-600'
    if (value >= thresholds.warning) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getMetricBadge = (value: number, thresholds: { good: number, warning: number }, labels: string[]) => {
    if (value >= thresholds.good) return <Badge variant="default" className="bg-green-100 text-green-800">{labels[0]}</Badge>
    if (value >= thresholds.warning) return <Badge variant="default" className="bg-yellow-100 text-yellow-800">{labels[1]}</Badge>
    return <Badge variant="default" className="bg-red-100 text-red-800">{labels[2]}</Badge>
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header with Bible verse */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center space-x-2">
          <Calculator className="w-8 h-8 text-blue-600" />
          <h1 className="text-3xl font-bold text-gray-900">Deal Analyzer</h1>
        </div>
        <blockquote className="text-lg text-gray-600 italic max-w-2xl mx-auto">
          "First sit down and estimate the cost." — Luke 14:28
        </blockquote>
        <p className="text-gray-600">Comprehensive property analysis with real-time sensitivity modeling</p>
      </div>

      <Tabs defaultValue="inputs" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="inputs">Property Inputs</TabsTrigger>
          <TabsTrigger value="sensitivity">Sensitivity Analysis</TabsTrigger>
          <TabsTrigger value="results">Results & Metrics</TabsTrigger>
        </TabsList>

        <TabsContent value="inputs" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <DollarSign className="w-5 h-5 mr-2 text-blue-600" />
                  Property Details
                </CardTitle>
                <CardDescription>Basic property and financing information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="purchasePrice">Purchase Price ($)</Label>
                  <Input
                    id="purchasePrice"
                    type="number"
                    value={inputs.purchasePrice}
                    onChange={(e) => handleInputChange('purchasePrice', Number(e.target.value))}
                  />
                </div>
                <div>
                  <Label htmlFor="downPayment">Down Payment ($)</Label>
                  <Input
                    id="downPayment"
                    type="number"
                    value={inputs.downPayment}
                    onChange={(e) => handleInputChange('downPayment', Number(e.target.value))}
                  />
                </div>
                <div>
                  <Label htmlFor="interestRate">Interest Rate (%)</Label>
                  <Input
                    id="interestRate"
                    type="number"
                    step="0.1"
                    value={inputs.interestRate}
                    onChange={(e) => handleInputChange('interestRate', Number(e.target.value))}
                  />
                </div>
                <div>
                  <Label htmlFor="loanTerm">Loan Term (years)</Label>
                  <Input
                    id="loanTerm"
                    type="number"
                    value={inputs.loanTerm}
                    onChange={(e) => handleInputChange('loanTerm', Number(e.target.value))}
                  />
                </div>
                <div>
                  <Label htmlFor="closingCosts">Closing Costs ($)</Label>
                  <Input
                    id="closingCosts"
                    type="number"
                    value={inputs.closingCosts}
                    onChange={(e) => handleInputChange('closingCosts', Number(e.target.value))}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Home className="w-5 h-5 mr-2 text-green-600" />
                  Income & Expenses
                </CardTitle>
                <CardDescription>Monthly income and operating expenses</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="monthlyRent">Monthly Rent ($)</Label>
                  <Input
                    id="monthlyRent"
                    type="number"
                    value={inputs.monthlyRent}
                    onChange={(e) => handleInputChange('monthlyRent', Number(e.target.value))}
                  />
                </div>
                <div>
                  <Label htmlFor="vacancyRate">Vacancy Rate (%)</Label>
                  <Input
                    id="vacancyRate"
                    type="number"
                    step="0.1"
                    value={inputs.vacancyRate}
                    onChange={(e) => handleInputChange('vacancyRate', Number(e.target.value))}
                  />
                </div>
                <div>
                  <Label htmlFor="operatingExpenses">Operating Expenses ($)</Label>
                  <Input
                    id="operatingExpenses"
                    type="number"
                    value={inputs.operatingExpenses}
                    onChange={(e) => handleInputChange('operatingExpenses', Number(e.target.value))}
                  />
                </div>
                <div>
                  <Label htmlFor="propertyTaxes">Property Taxes ($)</Label>
                  <Input
                    id="propertyTaxes"
                    type="number"
                    value={inputs.propertyTaxes}
                    onChange={(e) => handleInputChange('propertyTaxes', Number(e.target.value))}
                  />
                </div>
                <div>
                  <Label htmlFor="insurance">Insurance ($)</Label>
                  <Input
                    id="insurance"
                    type="number"
                    value={inputs.insurance}
                    onChange={(e) => handleInputChange('insurance', Number(e.target.value))}
                  />
                </div>
                <div>
                  <Label htmlFor="managementFee">Management Fee ($)</Label>
                  <Input
                    id="managementFee"
                    type="number"
                    value={inputs.managementFee}
                    onChange={(e) => handleInputChange('managementFee', Number(e.target.value))}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="sensitivity" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="w-5 h-5 mr-2 text-purple-600" />
                Sensitivity Analysis
              </CardTitle>
              <CardDescription>Adjust key variables to see impact on returns</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <Label>Down Payment: {sensitivityInputs.downPaymentPercent}%</Label>
                    <span className="text-sm text-gray-600">
                      ${(inputs.purchasePrice * sensitivityInputs.downPaymentPercent / 100).toLocaleString()}
                    </span>
                  </div>
                  <Slider
                    value={[sensitivityInputs.downPaymentPercent]}
                    onValueChange={(value) => handleSensitivityChange('downPaymentPercent', value)}
                    max={50}
                    min={5}
                    step={1}
                    className="w-full"
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <Label>Interest Rate Adjustment: {sensitivityInputs.interestRateAdjustment > 0 ? '+' : ''}{sensitivityInputs.interestRateAdjustment}%</Label>
                    <span className="text-sm text-gray-600">
                      {(inputs.interestRate + sensitivityInputs.interestRateAdjustment).toFixed(2)}%
                    </span>
                  </div>
                  <Slider
                    value={[sensitivityInputs.interestRateAdjustment]}
                    onValueChange={(value) => handleSensitivityChange('interestRateAdjustment', value)}
                    max={3}
                    min={-3}
                    step={0.1}
                    className="w-full"
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <Label>Rent Adjustment: {sensitivityInputs.rentAdjustment > 0 ? '+' : ''}{sensitivityInputs.rentAdjustment}%</Label>
                    <span className="text-sm text-gray-600">
                      ${(inputs.monthlyRent * (1 + sensitivityInputs.rentAdjustment / 100)).toLocaleString()}
                    </span>
                  </div>
                  <Slider
                    value={[sensitivityInputs.rentAdjustment]}
                    onValueChange={(value) => handleSensitivityChange('rentAdjustment', value)}
                    max={30}
                    min={-30}
                    step={1}
                    className="w-full"
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <Label>Expense Adjustment: {sensitivityInputs.expenseAdjustment > 0 ? '+' : ''}{sensitivityInputs.expenseAdjustment}%</Label>
                    <span className="text-sm text-gray-600">
                      {sensitivityInputs.expenseAdjustment > 0 ? '+' : ''}{sensitivityInputs.expenseAdjustment}%
                    </span>
                  </div>
                  <Slider
                    value={[sensitivityInputs.expenseAdjustment]}
                    onValueChange={(value) => handleSensitivityChange('expenseAdjustment', value)}
                    max={50}
                    min={-30}
                    step={1}
                    className="w-full"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="results" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center">
                    <DollarSign className="w-5 h-5 mr-2 text-blue-600" />
                    Net Operating Income
                  </span>
                  {getMetricBadge(outputs.capRate, { good: 8, warning: 5 }, ['Excellent', 'Good', 'Poor'])}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900">
                  ${outputs.noi.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                </div>
                <p className="text-sm text-gray-600 mt-1">Annual</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center">
                    <TrendingUp className="w-5 h-5 mr-2 text-green-600" />
                    Cap Rate
                  </span>
                  {getMetricBadge(outputs.capRate, { good: 8, warning: 5 }, ['Excellent', 'Good', 'Poor'])}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${getMetricColor(outputs.capRate, { good: 8, warning: 5 })}`}>
                  {outputs.capRate.toFixed(2)}%
                </div>
                <p className="text-sm text-gray-600 mt-1">Annual return</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center">
                    <DollarSign className="w-5 h-5 mr-2 text-purple-600" />
                    Cash-on-Cash Return
                  </span>
                  {getMetricBadge(outputs.cashOnCash, { good: 10, warning: 6 }, ['Excellent', 'Good', 'Poor'])}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${getMetricColor(outputs.cashOnCash, { good: 10, warning: 6 })}`}>
                  {outputs.cashOnCash.toFixed(2)}%
                </div>
                <p className="text-sm text-gray-600 mt-1">On invested capital</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center">
                    <Calculator className="w-5 h-5 mr-2 text-orange-600" />
                    DSCR
                  </span>
                  {outputs.dscr >= 1.25 ? 
                    <Badge variant="default" className="bg-green-100 text-green-800">Strong</Badge> :
                    outputs.dscr >= 1.0 ?
                    <Badge variant="default" className="bg-yellow-100 text-yellow-800">Marginal</Badge> :
                    <Badge variant="default" className="bg-red-100 text-red-800">Weak</Badge>
                  }
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${outputs.dscr >= 1.25 ? 'text-green-600' : outputs.dscr >= 1.0 ? 'text-yellow-600' : 'text-red-600'}`}>
                  {outputs.dscr.toFixed(2)}x
                </div>
                <p className="text-sm text-gray-600 mt-1">Debt service coverage</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <DollarSign className="w-5 h-5 mr-2 text-blue-600" />
                  Annual Cash Flow
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${outputs.annualCashFlow >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  ${outputs.annualCashFlow.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                </div>
                <p className="text-sm text-gray-600 mt-1">After debt service</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center">
                    <AlertTriangle className="w-5 h-5 mr-2 text-red-600" />
                    Breakeven Occupancy
                  </span>
                  {outputs.breakevenOccupancy <= 70 ? 
                    <Badge variant="default" className="bg-green-100 text-green-800">Low Risk</Badge> :
                    outputs.breakevenOccupancy <= 85 ?
                    <Badge variant="default" className="bg-yellow-100 text-yellow-800">Moderate</Badge> :
                    <Badge variant="default" className="bg-red-100 text-red-800">High Risk</Badge>
                  }
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${outputs.breakevenOccupancy <= 70 ? 'text-green-600' : outputs.breakevenOccupancy <= 85 ? 'text-yellow-600' : 'text-red-600'}`}>
                  {outputs.breakevenOccupancy.toFixed(1)}%
                </div>
                <p className="text-sm text-gray-600 mt-1">To cover expenses</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Deal Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm text-gray-600">Loan Amount</Label>
                  <div className="text-lg font-semibold">${outputs.loanAmount.toLocaleString()}</div>
                </div>
                <div>
                  <Label className="text-sm text-gray-600">Monthly Payment</Label>
                  <div className="text-lg font-semibold">${outputs.monthlyPayment.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
                </div>
                <div>
                  <Label className="text-sm text-gray-600">Total Cash Invested</Label>
                  <div className="text-lg font-semibold">${outputs.totalCashInvested.toLocaleString()}</div>
                </div>
                <div>
                  <Label className="text-sm text-gray-600">LTV Ratio</Label>
                  <div className="text-lg font-semibold">{((outputs.loanAmount / inputs.purchasePrice) * 100).toFixed(1)}%</div>
                </div>
              </div>
              
              <Separator />
              
              <div className="flex space-x-4">
                <Button className="flex-1">Save Analysis</Button>
                <Button variant="outline" className="flex-1">Export Report</Button>
                <Button variant="outline" className="flex-1">Get Financing</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}