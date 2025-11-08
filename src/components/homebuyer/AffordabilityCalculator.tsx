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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Calculator, Home, DollarSign, TrendingUp, MapPin, GraduationCap, Clock, Shield } from 'lucide-react'

interface AffordabilityInputs {
  annualIncome: number
  monthlyDebts: number
  creditScore: number
  downPayment: number
  interestRate: number
  loanTerm: number
  propertyTaxRate: number
  insuranceRate: number
  hoaFees: number
  location: string
}

interface AffordabilityOutputs {
  maxPayment: number
  maxLoanAmount: number
  maxHomePrice: number
  minDownPayment: number
  monthlyPITI: number
  totalMonthlyPayment: number
  cashToClose: number
  dtiRatio: number
  recommendedPriceRange: {
    min: number
    max: number
    comfortable: number
  }
}

interface LoanProgram {
  name: string
  minDownPayment: number
  minCreditScore: number
  maxDTI: number
  description: string
}

const LOAN_PROGRAMS: LoanProgram[] = [
  {
    name: 'Conventional',
    minDownPayment: 5,
    minCreditScore: 620,
    maxDTI: 45,
    description: 'Standard loan with best rates for strong borrowers'
  },
  {
    name: 'FHA',
    minDownPayment: 3.5,
    minCreditScore: 580,
    maxDTI: 50,
    description: 'Government-backed with lower down payment requirements'
  },
  {
    name: 'VA',
    minDownPayment: 0,
    minCreditScore: 620,
    maxDTI: 41,
    description: 'No down payment for eligible veterans and service members'
  },
  {
    name: 'USDA',
    minDownPayment: 0,
    minCreditScore: 640,
    maxDTI: 41,
    description: 'No down payment for eligible rural properties'
  }
]

export default function AffordabilityCalculator() {
  const [inputs, setInputs] = useState<AffordabilityInputs>({
    annualIncome: 100000,
    monthlyDebts: 500,
    creditScore: 720,
    downPayment: 50000,
    interestRate: 6.5,
    loanTerm: 30,
    propertyTaxRate: 1.2,
    insuranceRate: 0.5,
    hoaFees: 0,
    location: ''
  })

  const [outputs, setOutputs] = useState<AffordabilityOutputs>({
    maxPayment: 0,
    maxLoanAmount: 0,
    maxHomePrice: 0,
    minDownPayment: 0,
    monthlyPITI: 0,
    totalMonthlyPayment: 0,
    cashToClose: 0,
    dtiRatio: 0,
    recommendedPriceRange: {
      min: 0,
      max: 0,
      comfortable: 0
    }
  })

  const [selectedProgram, setSelectedProgram] = useState<LoanProgram>(LOAN_PROGRAMS[0])
  const [scenarioInputs, setScenarioInputs] = useState({
    downPaymentPercent: 20,
    interestRateAdjustment: 0,
    debtAdjustment: 0
  })

  // Calculate affordability metrics
  const calculateAffordability = (inputs: AffordabilityInputs, program: LoanProgram): AffordabilityOutputs => {
    const monthlyIncome = inputs.annualIncome / 12
    const maxDTI = program.maxDTI / 100
    
    // Calculate maximum payment based on DTI
    const maxPayment = (monthlyIncome * maxDTI) - inputs.monthlyDebts
    
    // Calculate maximum loan amount
    const monthlyRate = inputs.interestRate / 100 / 12
    const numPayments = inputs.loanTerm * 12
    const maxLoanAmount = maxPayment / (monthlyRate * Math.pow(1 + monthlyRate, numPayments) / 
                         (Math.pow(1 + monthlyRate, numPayments) - 1))
    
    // Calculate maximum home price
    const maxHomePrice = maxLoanAmount + inputs.downPayment
    
    // Calculate minimum down payment
    const minDownPayment = maxHomePrice * (program.minDownPayment / 100)
    
    // Calculate monthly PITI for max home price
    const monthlyPrincipalInterest = maxPayment
    const monthlyPropertyTax = (maxHomePrice * inputs.propertyTaxRate / 100) / 12
    const monthlyInsurance = (maxHomePrice * inputs.insuranceRate / 100) / 12
    const monthlyPITI = monthlyPrincipalInterest + monthlyPropertyTax + monthlyInsurance
    
    // Calculate total monthly payment
    const totalMonthlyPayment = monthlyPITI + inputs.hoaFees
    
    // Calculate cash to close (estimated 3% for closing costs)
    const cashToClose = inputs.downPayment + (maxHomePrice * 0.03)
    
    // Calculate DTI ratio
    const dtiRatio = ((totalMonthlyPayment + inputs.monthlyDebts) / monthlyIncome) * 100
    
    // Calculate recommended price ranges
    const conservativeMaxPayment = monthlyIncome * 0.28 - inputs.monthlyDebts
    const conservativeLoanAmount = conservativeMaxPayment / (monthlyRate * Math.pow(1 + monthlyRate, numPayments) / 
                               (Math.pow(1 + monthlyRate, numPayments) - 1))
    const conservativeHomePrice = conservativeLoanAmount + inputs.downPayment
    
    const comfortableHomePrice = maxHomePrice * 0.85 // 85% of maximum
    
    return {
      maxPayment,
      maxLoanAmount,
      maxHomePrice,
      minDownPayment,
      monthlyPITI,
      totalMonthlyPayment,
      cashToClose,
      dtiRatio,
      recommendedPriceRange: {
        min: conservativeHomePrice,
        max: maxHomePrice,
        comfortable: comfortableHomePrice
      }
    }
  }

  // Apply scenario adjustments
  const applyScenario = (baseInputs: AffordabilityInputs, scenario: typeof scenarioInputs): AffordabilityInputs => {
    const adjustedInputs = { ...baseInputs }
    
    // Adjust down payment
    adjustedInputs.downPayment = (baseInputs.annualIncome * 3) * (scenario.downPaymentPercent / 100)
    
    // Adjust interest rate
    adjustedInputs.interestRate = baseInputs.interestRate + scenario.interestRateAdjustment
    
    // Adjust debts
    adjustedInputs.monthlyDebts = baseInputs.monthlyDebts * (1 + scenario.debtAdjustment / 100)
    
    return adjustedInputs
  }

  // Recalculate when inputs change
  useEffect(() => {
    const adjustedInputs = applyScenario(inputs, scenarioInputs)
    const results = calculateAffordability(adjustedInputs, selectedProgram)
    setOutputs(results)
  }, [inputs, scenarioInputs, selectedProgram])

  const handleInputChange = (field: keyof AffordabilityInputs, value: number | string) => {
    setInputs(prev => ({ ...prev, [field]: value }))
  }

  const handleScenarioChange = (field: keyof typeof scenarioInputs, value: number[]) => {
    setScenarioInputs(prev => ({ ...prev, [field]: value[0] }))
  }

  const getEligiblePrograms = () => {
    return LOAN_PROGRAMS.filter(program => 
      inputs.creditScore >= program.minCreditScore
    )
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(amount)
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header with Bible verse */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center space-x-2">
          <Calculator className="w-8 h-8 text-blue-600" />
          <h1 className="text-3xl font-bold text-gray-900">Affordability Calculator</h1>
        </div>
        <blockquote className="text-lg text-gray-600 italic max-w-2xl mx-auto">
          "The plans of the diligent lead to abundance." — Proverbs 21:5
        </blockquote>
        <p className="text-gray-600">Discover your home buying budget with personalized affordability analysis</p>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="profile">Financial Profile</TabsTrigger>
          <TabsTrigger value="scenarios">What-If Scenarios</TabsTrigger>
          <TabsTrigger value="results">Affordability Results</TabsTrigger>
          <TabsTrigger value="programs">Loan Programs</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <DollarSign className="w-5 h-5 mr-2 text-green-600" />
                  Income & Debts
                </CardTitle>
                <CardDescription>Your financial foundation</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="annualIncome">Annual Income ($)</Label>
                  <Input
                    id="annualIncome"
                    type="number"
                    value={inputs.annualIncome}
                    onChange={(e) => handleInputChange('annualIncome', Number(e.target.value))}
                  />
                </div>
                <div>
                  <Label htmlFor="monthlyDebts">Monthly Debts ($)</Label>
                  <Input
                    id="monthlyDebts"
                    type="number"
                    value={inputs.monthlyDebts}
                    onChange={(e) => handleInputChange('monthlyDebts', Number(e.target.value))}
                  />
                  <p className="text-xs text-gray-500 mt-1">Car loans, student loans, credit cards</p>
                </div>
                <div>
                  <Label htmlFor="creditScore">Credit Score</Label>
                  <Input
                    id="creditScore"
                    type="number"
                    min="300"
                    max="850"
                    value={inputs.creditScore}
                    onChange={(e) => handleInputChange('creditScore', Number(e.target.value))}
                  />
                </div>
                <div>
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    placeholder="City, State or ZIP code"
                    value={inputs.location}
                    onChange={(e) => handleInputChange('location', e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Home className="w-5 h-5 mr-2 text-blue-600" />
                  Loan & Property Details
                </CardTitle>
                <CardDescription>Financing and property assumptions</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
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
                  <Select value={inputs.loanTerm.toString()} onValueChange={(value) => handleInputChange('loanTerm', Number(value))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="15">15 years</SelectItem>
                      <SelectItem value="20">20 years</SelectItem>
                      <SelectItem value="30">30 years</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="propertyTaxRate">Property Tax Rate (%)</Label>
                  <Input
                    id="propertyTaxRate"
                    type="number"
                    step="0.1"
                    value={inputs.propertyTaxRate}
                    onChange={(e) => handleInputChange('propertyTaxRate', Number(e.target.value))}
                  />
                </div>
                <div>
                  <Label htmlFor="insuranceRate">Insurance Rate (%)</Label>
                  <Input
                    id="insuranceRate"
                    type="number"
                    step="0.1"
                    value={inputs.insuranceRate}
                    onChange={(e) => handleInputChange('insuranceRate', Number(e.target.value))}
                  />
                </div>
                <div>
                  <Label htmlFor="hoaFees">Monthly HOA Fees ($)</Label>
                  <Input
                    id="hoaFees"
                    type="number"
                    value={inputs.hoaFees}
                    onChange={(e) => handleInputChange('hoaFees', Number(e.target.value))}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="scenarios" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="w-5 h-5 mr-2 text-purple-600" />
                What-If Scenarios
              </CardTitle>
              <CardDescription>Explore how different scenarios affect your affordability</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <Label>Down Payment: {scenarioInputs.downPaymentPercent}% of Annual Income</Label>
                    <span className="text-sm text-gray-600">
                      {formatCurrency((inputs.annualIncome * 3) * (scenarioInputs.downPaymentPercent / 100))}
                    </span>
                  </div>
                  <Slider
                    value={[scenarioInputs.downPaymentPercent]}
                    onValueChange={(value) => handleScenarioChange('downPaymentPercent', value)}
                    max={50}
                    min={5}
                    step={1}
                    className="w-full"
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <Label>Interest Rate Adjustment: {scenarioInputs.interestRateAdjustment > 0 ? '+' : ''}{scenarioInputs.interestRateAdjustment}%</Label>
                    <span className="text-sm text-gray-600">
                      {(inputs.interestRate + scenarioInputs.interestRateAdjustment).toFixed(2)}%
                    </span>
                  </div>
                  <Slider
                    value={[scenarioInputs.interestRateAdjustment]}
                    onValueChange={(value) => handleScenarioChange('interestRateAdjustment', value)}
                    max={3}
                    min={-3}
                    step={0.1}
                    className="w-full"
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <Label>Debt Adjustment: {scenarioInputs.debtAdjustment > 0 ? '+' : ''}{scenarioInputs.debtAdjustment}%</Label>
                    <span className="text-sm text-gray-600">
                      {formatCurrency(inputs.monthlyDebts * (1 + scenarioInputs.debtAdjustment / 100))}
                    </span>
                  </div>
                  <Slider
                    value={[scenarioInputs.debtAdjustment]}
                    onValueChange={(value) => handleScenarioChange('debtAdjustment', value)}
                    max={100}
                    min={-50}
                    step={5}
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
                <CardTitle className="flex items-center">
                  <Home className="w-5 h-5 mr-2 text-blue-600" />
                  Maximum Home Price
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900">
                  {formatCurrency(outputs.maxHomePrice)}
                </div>
                <p className="text-sm text-gray-600 mt-1">Based on your qualifications</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <DollarSign className="w-5 h-5 mr-2 text-green-600" />
                  Maximum Loan Amount
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900">
                  {formatCurrency(outputs.maxLoanAmount)}
                </div>
                <p className="text-sm text-gray-600 mt-1">Pre-approved amount</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Calculator className="w-5 h-5 mr-2 text-purple-600" />
                  Monthly Payment
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900">
                  {formatCurrency(outputs.totalMonthlyPayment)}
                </div>
                <p className="text-sm text-gray-600 mt-1">PITI + HOA fees</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <DollarSign className="w-5 h-5 mr-2 text-orange-600" />
                  Cash to Close
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900">
                  {formatCurrency(outputs.cashToClose)}
                </div>
                <p className="text-sm text-gray-600 mt-1">Down payment + closing costs</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2 text-red-600" />
                  DTI Ratio
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${outputs.dtiRatio <= 36 ? 'text-green-600' : outputs.dtiRatio <= 43 ? 'text-yellow-600' : 'text-red-600'}`}>
                  {outputs.dtiRatio.toFixed(1)}%
                </div>
                <p className="text-sm text-gray-600 mt-1">Debt-to-income ratio</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Shield className="w-5 h-5 mr-2 text-blue-600" />
                  Comfortable Range
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900">
                  {formatCurrency(outputs.recommendedPriceRange.comfortable)}
                </div>
                <p className="text-sm text-gray-600 mt-1">Recommended budget</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Recommended Price Range</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Conservative Budget</span>
                  <span className="font-semibold">{formatCurrency(outputs.recommendedPriceRange.min)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Comfortable Budget</span>
                  <span className="font-semibold text-green-600">{formatCurrency(outputs.recommendedPriceRange.comfortable)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Maximum Budget</span>
                  <span className="font-semibold text-orange-600">{formatCurrency(outputs.recommendedPriceRange.max)}</span>
                </div>
              </div>
              
              <Separator />
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm text-gray-600">Minimum Down Payment</Label>
                  <div className="text-lg font-semibold">{formatCurrency(outputs.minDownPayment)}</div>
                </div>
                <div>
                  <Label className="text-sm text-gray-600">Monthly PITI</Label>
                  <div className="text-lg font-semibold">{formatCurrency(outputs.monthlyPITI)}</div>
                </div>
              </div>
              
              <Separator />
              
              <div className="flex space-x-4">
                <Button className="flex-1">Get Pre-Approved</Button>
                <Button variant="outline" className="flex-1">Save Results</Button>
                <Button variant="outline" className="flex-1">Find Homes</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="programs" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Shield className="w-5 h-5 mr-2 text-blue-600" />
                Loan Programs
              </CardTitle>
              <CardDescription>Available loan programs based on your profile</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {getEligiblePrograms().map((program) => (
                  <Card 
                    key={program.name} 
                    className={`cursor-pointer transition-all ${
                      selectedProgram.name === program.name ? 'ring-2 ring-blue-500' : ''
                    }`}
                    onClick={() => setSelectedProgram(program)}
                  >
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        <span>{program.name}</span>
                        {selectedProgram.name === program.name && (
                          <Badge variant="default">Selected</Badge>
                        )}
                      </CardTitle>
                      <CardDescription>{program.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Min Down Payment:</span>
                          <span className="font-semibold">{program.minDownPayment}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Min Credit Score:</span>
                          <span className="font-semibold">{program.minCreditScore}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Max DTI:</span>
                          <span className="font-semibold">{program.maxDTI}%</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}