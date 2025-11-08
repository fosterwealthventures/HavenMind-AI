'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Progress } from '@/components/ui/progress'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { FileText, Upload, CheckCircle, Clock, AlertCircle, Target, DollarSign, Users, Calendar } from 'lucide-react'

interface Milestone {
  id: string
  name: string
  description: string
  state: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'WAIVED' | 'CANCELLED'
  dueAt?: Date
  completedAt?: Date
  order: number
}

interface Condition {
  id: string
  title: string
  description?: string
  status: 'PENDING' | 'SATISFIED' | 'WAIVED' | 'CANCELLED'
  category?: string
  dueAt?: Date
  completedAt?: Date
}

interface Document {
  id: string
  filename: string
  originalName: string
  fileSize: number
  mimeType: string
  status: 'UPLOADED' | 'REVIEWING' | 'APPROVED' | 'REJECTED' | 'EXPIRED'
  uploadedAt: Date
  qaChecked: boolean
  qaNotes?: string
}

interface LoanApplication {
  id: string
  loanAmount: number
  loanProduct: 'CONVENTIONAL' | 'FHA' | 'VA' | 'USDA' | 'DSCR' | 'PORTFOLIO'
  status: 'PRE_QUAL' | 'DISCLOSURES_ACK' | 'DOCS_IN' | 'UW_SUBMITTED' | 'CONDITIONAL_APPROVAL' | 'CTC' | 'FUNDED' | 'CLOSED' | 'CANCELLED'
  propertyAddress: string
  borrowerInfo: {
    name: string
    email: string
    phone: string
    creditScore: number
    annualIncome: number
    monthlyDebts: number
  }
  loanDetails: {
    interestRate: number
    loanTerm: number
    downPayment: number
    estimatedValue: number
  }
}

const MILESTONE_STEPS = [
  { key: 'PRE_QUAL', name: 'Pre-Qualification', description: 'Initial loan assessment' },
  { key: 'DISCLOSURES_ACK', name: 'Disclosures Acknowledged', description: 'Loan disclosures reviewed and signed' },
  { key: 'DOCS_IN', name: 'Documents Submitted', description: 'All required documents uploaded' },
  { key: 'UW_SUBMITTED', name: 'Underwriting Submitted', description: 'Application sent to underwriting' },
  { key: 'CONDITIONAL_APPROVAL', name: 'Conditional Approval', description: 'Approved with conditions' },
  { key: 'CTC', name: 'Clear to Close', description: 'All conditions satisfied' },
  { key: 'FUNDED', name: 'Funded', description: 'Loan funded and closed' }
]

const LOAN_PRODUCTS = [
  { value: 'CONVENTIONAL', label: 'Conventional', description: 'Standard loan with competitive rates' },
  { value: 'FHA', label: 'FHA', description: 'Government-backed with low down payment' },
  { value: 'VA', label: 'VA', description: 'No down payment for veterans' },
  { value: 'USDA', label: 'USDA', description: 'Rural property loans' },
  { value: 'DSCR', label: 'DSCR', description: 'Debt service coverage ratio loans' },
  { value: 'PORTFOLIO', label: 'Portfolio', description: 'Lender-held loans' }
]

const DOCUMENT_TYPES = [
  { name: 'Pay Stubs', required: true, description: 'Last 30 days of pay stubs' },
  { name: 'W-2 Forms', required: true, description: 'Last 2 years W-2 forms' },
  { name: 'Tax Returns', required: true, description: 'Last 2 years tax returns' },
  { name: 'Bank Statements', required: true, description: 'Last 2 months bank statements' },
  { name: 'ID Verification', required: true, description: 'Government-issued ID' },
  { name: 'Purchase Agreement', required: true, description: 'Signed purchase agreement' },
  { name: 'Property Insurance', required: false, description: 'Homeowner insurance quote' },
  { name: 'Additional Income', required: false, description: 'Bonus, commission, or other income docs' }
]

export default function LOASystem() {
  const [loanApplication, setLoanApplication] = useState<LoanApplication>({
    id: 'loan-123',
    loanAmount: 400000,
    loanProduct: 'CONVENTIONAL',
    status: 'PRE_QUAL',
    propertyAddress: '123 Main St, Anytown, ST 12345',
    borrowerInfo: {
      name: 'John Doe',
      email: 'john.doe@email.com',
      phone: '(555) 123-4567',
      creditScore: 720,
      annualIncome: 120000,
      monthlyDebts: 800
    },
    loanDetails: {
      interestRate: 6.5,
      loanTerm: 30,
      downPayment: 80000,
      estimatedValue: 500000
    }
  })

  const [milestones, setMilestones] = useState<Milestone[]>([
    {
      id: '1',
      name: 'Pre-Qualification',
      description: 'Initial loan assessment completed',
      state: 'COMPLETED',
      completedAt: new Date('2024-01-15'),
      order: 1
    },
    {
      id: '2',
      name: 'Disclosures Acknowledged',
      description: 'Loan disclosures reviewed and signed',
      state: 'IN_PROGRESS',
      order: 2
    },
    {
      id: '3',
      name: 'Documents Submitted',
      description: 'All required documents uploaded',
      state: 'PENDING',
      dueAt: new Date('2024-02-01'),
      order: 3
    },
    {
      id: '4',
      name: 'Underwriting Submitted',
      description: 'Application sent to underwriting',
      state: 'PENDING',
      order: 4
    },
    {
      id: '5',
      name: 'Conditional Approval',
      description: 'Approved with conditions',
      state: 'PENDING',
      order: 5
    },
    {
      id: '6',
      name: 'Clear to Close',
      description: 'All conditions satisfied',
      state: 'PENDING',
      order: 6
    },
    {
      id: '7',
      name: 'Funded',
      description: 'Loan funded and closed',
      state: 'PENDING',
      order: 7
    }
  ])

  const [conditions, setConditions] = useState<Condition[]>([
    {
      id: '1',
      title: 'Verification of Employment',
      description: 'Current employment verification required',
      status: 'PENDING',
      category: 'Employment',
      dueAt: new Date('2024-01-25')
    },
    {
      id: '2',
      title: 'Appraisal Report',
      description: 'Property appraisal must meet value requirements',
      status: 'PENDING',
      category: 'Property'
    },
    {
      id: '3',
      title: 'Title Insurance',
      description: 'Clear title search and insurance required',
      status: 'PENDING',
      category: 'Title'
    }
  ])

  const [documents, setDocuments] = useState<Document[]>([
    {
      id: '1',
      filename: 'pay_stubs_jan.pdf',
      originalName: 'Pay Stubs January 2024.pdf',
      fileSize: 245760,
      mimeType: 'application/pdf',
      status: 'APPROVED',
      uploadedAt: new Date('2024-01-16'),
      qaChecked: true
    },
    {
      id: '2',
      filename: 'w2_2023.pdf',
      originalName: 'W-2 Form 2023.pdf',
      fileSize: 153600,
      mimeType: 'application/pdf',
      status: 'REVIEWING',
      uploadedAt: new Date('2024-01-17'),
      qaChecked: false
    }
  ])

  const [activeTab, setActiveTab] = useState('overview')

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED':
      case 'APPROVED':
      case 'SATISFIED':
        return 'text-green-600'
      case 'IN_PROGRESS':
      case 'REVIEWING':
        return 'text-blue-600'
      case 'PENDING':
        return 'text-yellow-600'
      case 'CANCELLED':
      case 'REJECTED':
        return 'text-red-600'
      default:
        return 'text-gray-600'
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'COMPLETED':
      case 'APPROVED':
      case 'SATISFIED':
        return <Badge variant="default" className="bg-green-100 text-green-800">Complete</Badge>
      case 'IN_PROGRESS':
      case 'REVIEWING':
        return <Badge variant="default" className="bg-blue-100 text-blue-800">In Progress</Badge>
      case 'PENDING':
        return <Badge variant="default" className="bg-yellow-100 text-yellow-800">Pending</Badge>
      case 'CANCELLED':
      case 'REJECTED':
        return <Badge variant="default" className="bg-red-100 text-red-800">Cancelled</Badge>
      default:
        return <Badge variant="default">{status}</Badge>
    }
  }

  const getProgressPercentage = () => {
    const completedMilestones = milestones.filter(m => m.state === 'COMPLETED').length
    return (completedMilestones / milestones.length) * 100
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(date)
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center space-x-2">
          <FileText className="w-8 h-8 text-blue-600" />
          <h1 className="text-3xl font-bold text-gray-900">LOA Financing System</h1>
        </div>
        <p className="text-gray-600">Letter of Approval workspace with milestone tracking</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="milestones">Milestones</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="conditions">Conditions</TabsTrigger>
          <TabsTrigger value="details">Loan Details</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Loan Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center">
                  <Target className="w-5 h-5 mr-2 text-blue-600" />
                  Loan Application Summary
                </span>
                {getStatusBadge(loanApplication.status)}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div>
                  <Label className="text-sm text-gray-600">Loan Amount</Label>
                  <div className="text-2xl font-bold text-gray-900">
                    ${loanApplication.loanAmount.toLocaleString()}
                  </div>
                </div>
                <div>
                  <Label className="text-sm text-gray-600">Loan Product</Label>
                  <div className="text-lg font-semibold">{loanApplication.loanProduct}</div>
                </div>
                <div>
                  <Label className="text-sm text-gray-600">Interest Rate</Label>
                  <div className="text-2xl font-bold text-gray-900">
                    {loanApplication.loanDetails.interestRate}%
                  </div>
                </div>
                <div>
                  <Label className="text-sm text-gray-600">Monthly Payment</Label>
                  <div className="text-2xl font-bold text-gray-900">
                    ${Math.round(loanApplication.loanAmount * (loanApplication.loanDetails.interestRate / 100 / 12) / (1 - Math.pow(1 + loanApplication.loanDetails.interestRate / 100 / 12, -loanApplication.loanDetails.loanTerm * 12))).toLocaleString()}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Progress Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Calendar className="w-5 h-5 mr-2 text-green-600" />
                Application Progress
              </CardTitle>
              <CardDescription>Track your loan application journey</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Overall Progress</span>
                  <span>{getProgressPercentage().toFixed(0)}%</span>
                </div>
                <Progress value={getProgressPercentage()} className="h-3" />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-7 gap-2 mt-6">
                {MILESTONE_STEPS.map((step, index) => {
                  const milestone = milestones.find(m => m.name.includes(step.name.split(' ')[0]))
                  const isCompleted = milestone?.state === 'COMPLETED'
                  const isCurrent = milestone?.state === 'IN_PROGRESS'
                  
                  return (
                    <div key={step.key} className="text-center">
                      <div className={`w-8 h-8 rounded-full mx-auto mb-2 flex items-center justify-center text-sm font-medium ${
                        isCompleted ? 'bg-green-100 text-green-800' :
                        isCurrent ? 'bg-blue-100 text-blue-800' :
                        'bg-gray-100 text-gray-600'
                      }`}>
                        {isCompleted ? <CheckCircle className="w-4 h-4" /> : index + 1}
                      </div>
                      <div className="text-xs font-medium text-gray-900">{step.name}</div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          {/* Bible Verse */}
          <Card className="bg-blue-50">
            <CardContent className="pt-6">
              <blockquote className="text-center">
                <p className="text-lg text-gray-700 italic">
                  "Commit to the Lord whatever you do, and he will establish your plans."
                </p>
                <cite className="text-sm text-gray-600 mt-2 block">— Proverbs 16:3</cite>
              </blockquote>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button className="flex items-center justify-center space-x-2">
                  <Upload className="w-4 h-4" />
                  <span>Upload Documents</span>
                </Button>
                <Button variant="outline" className="flex items-center justify-center space-x-2">
                  <FileText className="w-4 h-4" />
                  <span>View Disclosures</span>
                </Button>
                <Button variant="outline" className="flex items-center justify-center space-x-2">
                  <Users className="w-4 h-4" />
                  <span>Contact Loan Officer</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="milestones" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Calendar className="w-5 h-5 mr-2 text-green-600" />
                Milestone Timeline
              </CardTitle>
              <CardDescription>Track progress through each stage of the loan process</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {milestones.map((milestone, index) => (
                  <div key={milestone.id} className="flex items-start space-x-4">
                    <div className={`w-6 h-6 rounded-full flex-shrink-0 mt-1 flex items-center justify-center ${
                      milestone.state === 'COMPLETED' ? 'bg-green-100' :
                      milestone.state === 'IN_PROGRESS' ? 'bg-blue-100' :
                      'bg-gray-100'
                    }`}>
                      {milestone.state === 'COMPLETED' ? (
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      ) : milestone.state === 'IN_PROGRESS' ? (
                        <Clock className="w-4 h-4 text-blue-600" />
                      ) : (
                        <div className="w-2 h-2 bg-gray-400 rounded-full" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-medium text-gray-900">{milestone.name}</h3>
                        <div className="flex items-center space-x-2">
                          {milestone.dueAt && (
                            <span className="text-xs text-gray-500">
                              Due: {formatDate(milestone.dueAt)}
                            </span>
                          )}
                          {getStatusBadge(milestone.state)}
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">{milestone.description}</p>
                      {milestone.completedAt && (
                        <p className="text-xs text-green-600 mt-1">
                          Completed: {formatDate(milestone.completedAt)}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="documents" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Upload className="w-5 h-5 mr-2 text-blue-600" />
                Document Management
              </CardTitle>
              <CardDescription>Upload and track required loan documents</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Bible Verse */}
              <div className="bg-blue-50 p-4 rounded-lg">
                <blockquote className="text-center">
                  <p className="text-lg text-gray-700 italic">
                    "Whatever you do, work at it with all your heart, as working for the Lord."
                  </p>
                  <cite className="text-sm text-gray-600 mt-2 block">— Colossians 3:23</cite>
                </blockquote>
              </div>

              {/* Document Upload */}
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Upload Documents</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Drag and drop files here or click to browse
                </p>
                <Button>Choose Files</Button>
              </div>

              {/* Required Documents */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Required Documents</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {DOCUMENT_TYPES.map((doc, index) => (
                    <div key={index} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium text-gray-900">{doc.name}</h4>
                        {doc.required && <Badge variant="destructive">Required</Badge>}
                      </div>
                      <p className="text-sm text-gray-600 mb-3">{doc.description}</p>
                      <Button variant="outline" size="sm" className="w-full">
                        Upload
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Uploaded Documents */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Uploaded Documents</h3>
                <div className="space-y-3">
                  {documents.map((doc) => (
                    <div key={doc.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <FileText className="w-5 h-5 text-gray-400" />
                        <div>
                          <h4 className="font-medium text-gray-900">{doc.originalName}</h4>
                          <p className="text-sm text-gray-600">
                            {formatFileSize(doc.fileSize)} • Uploaded {formatDate(doc.uploadedAt)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {getStatusBadge(doc.status)}
                        <Button variant="outline" size="sm">View</Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="conditions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <AlertCircle className="w-5 h-5 mr-2 text-orange-600" />
                Loan Conditions
              </CardTitle>
              <CardDescription>Track and satisfy loan conditions</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Bible Verse */}
              <div className="bg-blue-50 p-4 rounded-lg">
                <blockquote className="text-center">
                  <p className="text-lg text-gray-700 italic">
                    "Let us not become weary in doing good, for at the proper time we will reap a harvest if we do not give up."
                  </p>
                  <cite className="text-sm text-gray-600 mt-2 block">— Galatians 6:9</cite>
                </blockquote>
              </div>

              <div className="space-y-4">
                {conditions.map((condition) => (
                  <div key={condition.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium text-gray-900">{condition.title}</h3>
                      <div className="flex items-center space-x-2">
                        {condition.dueAt && (
                          <span className="text-xs text-gray-500">
                            Due: {formatDate(condition.dueAt)}
                          </span>
                        )}
                        {getStatusBadge(condition.status)}
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">{condition.description}</p>
                    {condition.category && (
                      <Badge variant="outline" className="mb-3">{condition.category}</Badge>
                    )}
                    <div className="flex space-x-2">
                      <Button size="sm">Satisfy Condition</Button>
                      <Button variant="outline" size="sm">View Details</Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="details" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Users className="w-5 h-5 mr-2 text-blue-600" />
                  Borrower Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-sm text-gray-600">Full Name</Label>
                  <div className="font-medium">{loanApplication.borrowerInfo.name}</div>
                </div>
                <div>
                  <Label className="text-sm text-gray-600">Email</Label>
                  <div className="font-medium">{loanApplication.borrowerInfo.email}</div>
                </div>
                <div>
                  <Label className="text-sm text-gray-600">Phone</Label>
                  <div className="font-medium">{loanApplication.borrowerInfo.phone}</div>
                </div>
                <div>
                  <Label className="text-sm text-gray-600">Credit Score</Label>
                  <div className="font-medium">{loanApplication.borrowerInfo.creditScore}</div>
                </div>
                <div>
                  <Label className="text-sm text-gray-600">Annual Income</Label>
                  <div className="font-medium">${loanApplication.borrowerInfo.annualIncome.toLocaleString()}</div>
                </div>
                <div>
                  <Label className="text-sm text-gray-600">Monthly Debts</Label>
                  <div className="font-medium">${loanApplication.borrowerInfo.monthlyDebts.toLocaleString()}</div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <DollarSign className="w-5 h-5 mr-2 text-green-600" />
                  Loan Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-sm text-gray-600">Property Address</Label>
                  <div className="font-medium">{loanApplication.propertyAddress}</div>
                </div>
                <div>
                  <Label className="text-sm text-gray-600">Loan Product</Label>
                  <div className="font-medium">{loanApplication.loanProduct}</div>
                </div>
                <div>
                  <Label className="text-sm text-gray-600">Loan Amount</Label>
                  <div className="font-medium">${loanApplication.loanAmount.toLocaleString()}</div>
                </div>
                <div>
                  <Label className="text-sm text-gray-600">Interest Rate</Label>
                  <div className="font-medium">{loanApplication.loanDetails.interestRate}%</div>
                </div>
                <div>
                  <Label className="text-sm text-gray-600">Loan Term</Label>
                  <div className="font-medium">{loanApplication.loanDetails.loanTerm} years</div>
                </div>
                <div>
                  <Label className="text-sm text-gray-600">Down Payment</Label>
                  <div className="font-medium">${loanApplication.loanDetails.downPayment.toLocaleString()}</div>
                </div>
                <div>
                  <Label className="text-sm text-gray-600">Estimated Value</Label>
                  <div className="font-medium">${loanApplication.loanDetails.estimatedValue.toLocaleString()}</div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Product Fit Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {LOAN_PRODUCTS.map((product) => (
                  <Card 
                    key={product.value} 
                    className={`cursor-pointer transition-all ${
                      loanApplication.loanProduct === product.value ? 'ring-2 ring-blue-500' : ''
                    }`}
                  >
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        <span className="text-lg">{product.label}</span>
                        {loanApplication.loanProduct === product.value && (
                          <Badge variant="default">Selected</Badge>
                        )}
                      </CardTitle>
                      <CardDescription>{product.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Button 
                        variant={loanApplication.loanProduct === product.value ? "default" : "outline"} 
                        className="w-full"
                      >
                        {loanApplication.loanProduct === product.value ? 'Selected' : 'Select'}
                      </Button>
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