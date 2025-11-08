'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Home, TrendingUp, Calculator, FileText, Users, MapPin, Shield, Target } from 'lucide-react'

export default function HomePage() {
  const [activeTab, setActiveTab] = useState('home')

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <h1 className="text-2xl font-bold text-blue-900">HavenMIND AI</h1>
                <p className="text-sm text-gray-600">— presented by Foster Wealth Ventures</p>
              </div>
            </div>
            <div className="flex space-x-4">
              <Button variant="ghost">Investors</Button>
              <Button variant="ghost">Home Buyers</Button>
              <Button variant="ghost">About</Button>
              <Button>Get Started</Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            The Real-Estate Intelligence Companion
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            For investors and homebuyers seeking clarity, confidence, and competitive advantage
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="text-lg px-8 py-3">
              Start as Investor
            </Button>
            <Button size="lg" variant="outline" className="text-lg px-8 py-3">
              Start as Home Buyer
            </Button>
          </div>
        </div>
      </section>

      {/* Bible Verse */}
      <section className="py-12 bg-blue-50">
        <div className="max-w-4xl mx-auto text-center px-4">
          <blockquote className="text-2xl font-medium text-gray-700 italic">
            "Unless the Lord builds the house, the builders labor in vain."
          </blockquote>
          <cite className="text-lg text-gray-600 mt-4 block">— Psalms 127:1</cite>
        </div>
      </section>

      {/* Pillars */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h3 className="text-3xl font-bold text-center text-gray-900 mb-12">Our Pillars</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <Card className="text-center">
              <CardHeader>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Target className="w-6 h-6 text-blue-600" />
                </div>
                <CardTitle className="text-lg">Clarity</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">Crystal-clear math and insights for confident decision-making</p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Shield className="w-6 h-6 text-green-600" />
                </div>
                <CardTitle className="text-lg">Stewardship</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">Responsible management of resources and investments</p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <FileText className="w-6 h-6 text-purple-600" />
                </div>
                <CardTitle className="text-lg">Fair Dealing</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">Transparent processes and ethical practices</p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="w-6 h-6 text-orange-600" />
                </div>
                <CardTitle className="text-lg">Momentum</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">Accelerated progress from analysis to closing</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* User Journeys */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <h3 className="text-3xl font-bold text-center text-gray-900 mb-12">Choose Your Journey</h3>
          
          <Tabs defaultValue="investor" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="investor" className="text-lg py-3">
                <TrendingUp className="w-5 h-5 mr-2" />
                Investor Journey
              </TabsTrigger>
              <TabsTrigger value="homebuyer" className="text-lg py-3">
                <Home className="w-5 h-5 mr-2" />
                Home Buyer Journey
              </TabsTrigger>
            </TabsList>

            <TabsContent value="investor" className="mt-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Calculator className="w-5 h-5 mr-2 text-blue-600" />
                      Deal Analyzer
                    </CardTitle>
                    <CardDescription>
                      One-click Pro-Forma analysis with live sensitivity sliders
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm text-gray-600">
                      <li>• ROI, IRR, Cap Rate, DSCR calculations</li>
                      <li>• Cash-on-cash returns and breakeven analysis</li>
                      <li>• Live sensitivity sliders for key variables</li>
                      <li>• Comprehensive cash flow projections</li>
                    </ul>
                    <Button className="w-full mt-4">Analyze Deals</Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <MapPin className="w-5 h-5 mr-2 text-green-600" />
                      Market Intelligence
                    </CardTitle>
                    <CardDescription>
                      Rental optimizer and neighborhood trend detection
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm text-gray-600">
                      <li>• Dynamic rent and vacancy trends by ZIP</li>
                      <li>• Gentrification momentum indicators</li>
                      <li>• Crime and school trajectory analysis</li>
                      <li>• Permit and business opening tracking</li>
                    </ul>
                    <Button className="w-full mt-4">Explore Markets</Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Shield className="w-5 h-5 mr-2 text-purple-600" />
                      Compliance Tracker
                    </CardTitle>
                    <CardDescription>
                      Short-term rental legality and zoning insights
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm text-gray-600">
                      <li>• STR legality by jurisdiction</li>
                      <li>• HOA and condo constraints</li>
                      <li>• Zoning overlay analysis</li>
                      <li>• Plain-English compliance badges</li>
                    </ul>
                    <Button className="w-full mt-4">Check Compliance</Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <FileText className="w-5 h-5 mr-2 text-orange-600" />
                      LOA Financing
                    </CardTitle>
                    <CardDescription>
                      Pre-filled financing workspace with milestone tracking
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm text-gray-600">
                      <li>• Product fit recommendations</li>
                      <li>• Automated milestone timeline</li>
                      <li>• Document checklist management</li>
                      <li>• Progress tracking and alerts</li>
                    </ul>
                    <Button className="w-full mt-4">Get Financing</Button>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="homebuyer" className="mt-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Calculator className="w-5 h-5 mr-2 text-blue-600" />
                      Affordability Calculator
                    </CardTitle>
                    <CardDescription>
                      Quick profile to price range and payment analysis
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm text-gray-600">
                      <li>• Income, debts, credit analysis</li>
                      <li>• Price range recommendations</li>
                      <li>• Monthly payment estimates</li>
                      <li>• Cash-to-close calculations</li>
                    </ul>
                    <Button className="w-full mt-4">Calculate Affordability</Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <MapPin className="w-5 h-5 mr-2 text-green-600" />
                      Neighborhood Analysis
                    </CardTitle>
                    <CardDescription>
                      Schools, taxes, commute, and area insights
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm text-gray-600">
                      <li>• School district ratings</li>
                      <li>• Tax and insurance estimates</li>
                      <li>• Commute time analysis</li>
                      <li>• Flood zone and HOA information</li>
                    </ul>
                    <Button className="w-full mt-4">Research Areas</Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Users className="w-5 h-5 mr-2 text-purple-600" />
                      Compare Homes
                    </CardTitle>
                    <CardDescription>
                      Side-by-side payment comparisons across programs
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm text-gray-600">
                      <li>• Multiple down payment scenarios</li>
                      <li>• Loan program comparisons</li>
                      <li>• What-if analysis tools</li>
                      <li>• Total cost of ownership</li>
                    </ul>
                    <Button className="w-full mt-4">Compare Homes</Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <FileText className="w-5 h-5 mr-2 text-orange-600" />
                      Pre-Approval Process
                    </CardTitle>
                    <CardDescription>
                      LOA system with milestone tracking
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm text-gray-600">
                      <li>• Soft pre-qualification</li>
                      <li>• Document upload management</li>
                      <li>• Progress tracking</li>
                      <li>• Closing guidance</li>
                    </ul>
                    <Button className="w-full mt-4">Get Pre-Approved</Button>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* Features Overview */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h3 className="text-3xl font-bold text-center text-gray-900 mb-12">Key Features</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="flex items-start space-x-3">
              <Badge variant="secondary" className="mt-1">AI</Badge>
              <div>
                <h4 className="font-semibold text-gray-900">Personalized Deal Feed</h4>
                <p className="text-sm text-gray-600">Deals you'll like that are more likely to finance and cashflow</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <Badge variant="secondary" className="mt-1">Live</Badge>
              <div>
                <h4 className="font-semibold text-gray-900">What-If Studio</h4>
                <p className="text-sm text-gray-600">Instant impact analysis of down payments, points, and credits</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <Badge variant="secondary" className="mt-1">Smart</Badge>
              <div>
                <h4 className="font-semibold text-gray-900">Compliance Monitoring</h4>
                <p className="text-sm text-gray-600">Real-time regulatory changes and requirement tracking</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <Badge variant="secondary" className="mt-1">Fast</Badge>
              <div>
                <h4 className="font-semibold text-gray-900">One-Click Analysis</h4>
                <p className="text-sm text-gray-600">Comprehensive property evaluation in seconds</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <Badge variant="secondary" className="mt-1">Secure</Badge>
              <div>
                <h4 className="font-semibold text-gray-900">Audit Trail</h4>
                <p className="text-sm text-gray-600">Full event logging and compliance documentation</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <Badge variant="secondary" className="mt-1">Mobile</Badge>
              <div>
                <h4 className="font-semibold text-gray-900">On-the-Go Access</h4>
                <p className="text-sm text-gray-600">Full functionality from any device, anywhere</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-blue-900 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h3 className="text-3xl font-bold mb-6">Ready to Transform Your Real Estate Journey?</h3>
          <p className="text-xl text-blue-100 mb-8">
            Join thousands of investors and homebuyers who have found clarity and confidence with HavenMIND AI
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" variant="secondary" className="text-lg px-8 py-3">
              Get Started Free
            </Button>
            <Button size="lg" variant="outline" className="text-lg px-8 py-3 border-white text-white hover:bg-white hover:text-blue-900">
              Schedule Demo
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h4 className="text-white font-semibold mb-4">HavenMIND AI</h4>
              <p className="text-sm">The real-estate intelligence companion for investors and homebuyers.</p>
              <p className="text-sm mt-2">Presented by Foster Wealth Ventures</p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">For Investors</h4>
              <ul className="space-y-2 text-sm">
                <li>Deal Analyzer</li>
                <li>Market Intelligence</li>
                <li>Compliance Tracker</li>
                <li>Financing Solutions</li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">For Home Buyers</h4>
              <ul className="space-y-2 text-sm">
                <li>Affordability Calculator</li>
                <li>Neighborhood Analysis</li>
                <li>Home Comparison</li>
                <li>Pre-Approval Process</li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm">
                <li>About Us</li>
                <li>Contact</li>
                <li>Privacy Policy</li>
                <li>Terms of Service</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm">
            <p>&copy; 2024 HavenMIND AI. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}