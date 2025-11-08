
    'use client';
    import React, { useState, useEffect } from 'react';
import { Home, TrendingUp, Shield, Calculator, MapPin, FileText, CheckCircle, DollarSign, BarChart3, Search, Upload, Clock, Award } from 'lucide-react';

const HavenMindApp = () => {
  const [activeTab, setActiveTab] = useState('home');
  const [userType, setUserType] = useState('');
  const [dealData, setDealData] = useState({
    purchasePrice: 250000,
    downPayment: 20,
    interestRate: 7.5,
    monthlyRent: 2200,
    expenses: 800
  });

  const calculateROI = () => {
    const dp = dealData.purchasePrice * (dealData.downPayment / 100);
    const loanAmount = dealData.purchasePrice - dp;
    const monthlyPayment = (loanAmount * (dealData.interestRate / 100 / 12)) / (1 - Math.pow(1 + (dealData.interestRate / 100 / 12), -360));
    const noi = (dealData.monthlyRent * 12) - (dealData.expenses * 12) - (monthlyPayment * 12);
    const cashOnCash = (noi / dp) * 100;
    const capRate = ((dealData.monthlyRent * 12) - (dealData.expenses * 12)) / dealData.purchasePrice * 100;
    const dscr = ((dealData.monthlyRent * 12) - (dealData.expenses * 12)) / (monthlyPayment * 12);

    return { cashOnCash, capRate, dscr, noi, monthlyPayment };
  };

  const metrics = calculateROI();

  const Navigation = () => (
    <nav className="bg-slate-900 text-white p-4 shadow-lg">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Home className="h-8 w-8 text-blue-400" />
          <div>
            <h1 className="text-xl font-bold">HavenMIND AI</h1>
            <p className="text-sm text-slate-400">presented by Foster Wealth Ventures</p>
          </div>
        </div>
        <div className="flex space-x-6">
          <button 
            onClick={() => setActiveTab('home')}
            className={`px-4 py-2 rounded-lg transition-colors ${activeTab === 'home' ? 'bg-blue-600' : 'hover:bg-slate-700'}`}
          >
            Home
          </button>
          <button 
            onClick={() => { setActiveTab('investor'); setUserType('investor'); }}
            className={`px-4 py-2 rounded-lg transition-colors ${activeTab === 'investor' ? 'bg-blue-600' : 'hover:bg-slate-700'}`}
          >
            Investor
          </button>
          <button 
            onClick={() => { setActiveTab('homebuyer'); setUserType('homebuyer'); }}
            className={`px-4 py-2 rounded-lg transition-colors ${activeTab === 'homebuyer' ? 'bg-blue-600' : 'hover:bg-slate-700'}`}
          >
            Home Buyer
          </button>
          <button 
            onClick={() => setActiveTab('financing')}
            className={`px-4 py-2 rounded-lg transition-colors ${activeTab === 'financing' ? 'bg-blue-600' : 'hover:bg-slate-700'}`}
          >
            Financing
          </button>
        </div>
      </div>
    </nav>
  );

  const ScriptureQuote = ({ verse, reference, className = "" }) => (
    <div className={`bg-blue-50 border-l-4 border-blue-400 p-4 my-6 ${className}`}>
      <p className="text-blue-800 italic">"{verse}"</p>
      <p className="text-blue-600 text-sm mt-2">— {reference}</p>
    </div>
  );

  const HomePage = () => (
    <div className="max-w-6xl mx-auto p-6">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-slate-800 mb-4">
          The Real Estate Intelligence Companion
        </h1>
        <p className="text-xl text-slate-600 mb-8">
          For investors and homebuyers seeking clarity, stewardship, fair dealing, and momentum.
        </p>

        <ScriptureQuote 
          verse="Unless the Lord builds the house, the builders labor in vain."
          reference="Psalm 127:1"
        />
      </div>

      <div className="grid md:grid-cols-2 gap-8 mb-12">
        <div className="bg-white rounded-xl shadow-lg p-6 border border-slate-200 hover:shadow-xl transition-shadow">
          <div className="flex items-center mb-4">
            <TrendingUp className="h-8 w-8 text-green-600 mr-3" />
            <h3 className="text-2xl font-bold text-slate-800">For Investors</h3>
          </div>
          <p className="text-slate-600 mb-6">
            Comprehensive deal analysis, market intelligence, and compliance tracking for real estate investments.
          </p>
          <ul className="space-y-2 mb-6">
            <li className="flex items-center text-slate-700">
              <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
              Pro-Forma Analysis (NOI, Cap Rate, DSCR)
            </li>
            <li className="flex items-center text-slate-700">
              <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
              Rental Market Optimization
            </li>
            <li className="flex items-center text-slate-700">
              <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
              Neighborhood Trend Detection
            </li>
            <li className="flex items-center text-slate-700">
              <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
              Compliance & Regulation Tracking
            </li>
          </ul>
          <button 
            onClick={() => { setActiveTab('investor'); setUserType('investor'); }}
            className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition-colors"
          >
            Start Investing
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 border border-slate-200 hover:shadow-xl transition-shadow">
          <div className="flex items-center mb-4">
            <Home className="h-8 w-8 text-blue-600 mr-3" />
            <h3 className="text-2xl font-bold text-slate-800">For Home Buyers</h3>
          </div>
          <p className="text-slate-600 mb-6">
            Smart affordability calculations, home comparisons, and streamlined financing for your dream home.
          </p>
          <ul className="space-y-2 mb-6">
            <li className="flex items-center text-slate-700">
              <CheckCircle className="h-5 w-5 text-blue-500 mr-2" />
              Affordability & Area Analysis
            </li>
            <li className="flex items-center text-slate-700">
              <CheckCircle className="h-5 w-5 text-blue-500 mr-2" />
              Side-by-Side Home Comparisons
            </li>
            <li className="flex items-center text-slate-700">
              <CheckCircle className="h-5 w-5 text-blue-500 mr-2" />
              Pre-Approval Assistance
            </li>
            <li className="flex items-center text-slate-700">
              <CheckCircle className="h-5 w-5 text-blue-500 mr-2" />
              Milestone Timeline Tracking
            </li>
          </ul>
          <button 
            onClick={() => { setActiveTab('homebuyer'); setUserType('homebuyer'); }}
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Find Your Home
          </button>
        </div>
      </div>

      <div className="bg-slate-50 rounded-xl p-8">
        <h3 className="text-2xl font-bold text-slate-800 mb-6 text-center">Our Pillars</h3>
        <div className="grid md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-3">
              <Search className="h-8 w-8 text-blue-600" />
            </div>
            <h4 className="font-bold text-slate-800 mb-2">Clarity</h4>
            <p className="text-slate-600 text-sm">Crystal-clear math and transparent insights</p>
          </div>
          <div className="text-center">
            <div className="bg-green-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-3">
              <Shield className="h-8 w-8 text-green-600" />
            </div>
            <h4 className="font-bold text-slate-800 mb-2">Stewardship</h4>
            <p className="text-slate-600 text-sm">Responsible guidance and protection</p>
          </div>
          <div className="text-center">
            <div className="bg-purple-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-3">
              <Award className="h-8 w-8 text-purple-600" />
            </div>
            <h4 className="font-bold text-slate-800 mb-2">Fair Dealing</h4>
            <p className="text-slate-600 text-sm">Honest and ethical practices</p>
          </div>
          <div className="text-center">
            <div className="bg-orange-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-3">
              <TrendingUp className="h-8 w-8 text-orange-600" />
            </div>
            <h4 className="font-bold text-slate-800 mb-2">Momentum</h4>
            <p className="text-slate-600 text-sm">Keep deals moving forward efficiently</p>
          </div>
        </div>
      </div>
    </div>
  );

  const InvestorDashboard = () => (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-slate-800 mb-2">Investment Analysis</h2>
        <p className="text-slate-600">Comprehensive deal evaluation and market intelligence</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Deal Analyzer */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center mb-4">
            <Calculator className="h-6 w-6 text-blue-600 mr-2" />
            <h3 className="text-xl font-bold">Deal Analyzer</h3>
          </div>

          <ScriptureQuote 
            verse="First sit down and estimate the cost."
            reference="Luke 14:28"
            className="mb-6"
          />

          <div className="grid md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Purchase Price</label>
              <input
                type="number"
                value={dealData.purchasePrice}
                onChange={(e) => setDealData({...dealData, purchasePrice: parseInt(e.target.value)})}
                className="w-full border border-slate-300 rounded-lg px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Down Payment (%)</label>
              <input
                type="number"
                value={dealData.downPayment}
                onChange={(e) => setDealData({...dealData, downPayment: parseFloat(e.target.value)})}
                className="w-full border border-slate-300 rounded-lg px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Interest Rate (%)</label>
              <input
                type="number"
                step="0.1"
                value={dealData.interestRate}
                onChange={(e) => setDealData({...dealData, interestRate: parseFloat(e.target.value)})}
                className="w-full border border-slate-300 rounded-lg px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Monthly Rent</label>
              <input
                type="number"
                value={dealData.monthlyRent}
                onChange={(e) => setDealData({...dealData, monthlyRent: parseInt(e.target.value)})}
                className="w-full border border-slate-300 rounded-lg px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Monthly Expenses</label>
              <input
                type="number"
                value={dealData.expenses}
                onChange={(e) => setDealData({...dealData, expenses: parseInt(e.target.value)})}
                className="w-full border border-slate-300 rounded-lg px-3 py-2"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-green-50 p-4 rounded-lg">
              <h4 className="font-bold text-green-800 mb-2">Cash-on-Cash Return</h4>
              <p className="text-2xl font-bold text-green-600">{metrics.cashOnCash.toFixed(2)}%</p>
            </div>
            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="font-bold text-blue-800 mb-2">Cap Rate</h4>
              <p className="text-2xl font-bold text-blue-600">{metrics.capRate.toFixed(2)}%</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <h4 className="font-bold text-purple-800 mb-2">DSCR</h4>
              <p className="text-2xl font-bold text-purple-600">{metrics.dscr.toFixed(2)}</p>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg">
              <h4 className="font-bold text-orange-800 mb-2">Annual NOI</h4>
              <p className="text-2xl font-bold text-orange-600">${metrics.noi.toLocaleString()}</p>
            </div>
          </div>
        </div>

        {/* Quick Tools */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center mb-4">
              <BarChart3 className="h-6 w-6 text-green-600 mr-2" />
              <h3 className="text-lg font-bold">Rental Optimizer</h3>
            </div>

            <ScriptureQuote 
              verse="Know well the condition of your flocks; give attention to your herds."
              reference="Proverbs 27:23"
              className="mb-4 text-sm"
            />

            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-slate-600">Market Rent</span>
                <span className="font-bold">${dealData.monthlyRent}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Vacancy Rate</span>
                <span className="font-bold text-green-600">4.2%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Rent Growth</span>
                <span className="font-bold text-blue-600">+3.1%</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center mb-4">
              <MapPin className="h-6 w-6 text-purple-600 mr-2" />
              <h3 className="text-lg font-bold">Neighborhood Intel</h3>
            </div>

            <ScriptureQuote 
              verse="Seek the peace and prosperity of the city."
              reference="Jeremiah 29:7"
              className="mb-4 text-sm"
            />

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Crime Trend</span>
                <span className="text-green-600 font-bold">↓ 8%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600">New Permits</span>
                <span className="text-blue-600 font-bold">+15</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600">School Rating</span>
                <span className="text-orange-600 font-bold">8.2/10</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center mb-4">
              <Shield className="h-6 w-6 text-red-600 mr-2" />
              <h3 className="text-lg font-bold">Compliance Check</h3>
            </div>

            <ScriptureQuote 
              verse="Honest scales delight the Lord."
              reference="Proverbs 11:1"
              className="mb-4 text-sm"
            />

            <div className="space-y-2">
              <div className="flex items-center">
                <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                <span className="text-sm">STR Allowed</span>
              </div>
              <div className="flex items-center">
                <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                <span className="text-sm">No HOA Restrictions</span>
              </div>
              <div className="flex items-center">
                <CheckCircle className="h-4 w-4 text-yellow-500 mr-2" />
                <span className="text-sm">Zoning: R-2</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const HomeBuyerDashboard = () => (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-slate-800 mb-2">Home Buying Assistant</h2>
        <p className="text-slate-600">Smart affordability analysis and home comparison tools</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center mb-4">
            <DollarSign className="h-6 w-6 text-green-600 mr-2" />
            <h3 className="text-xl font-bold">Affordability Calculator</h3>
          </div>

          <ScriptureQuote 
            verse="The plans of the diligent lead to abundance."
            reference="Proverbs 21:5"
            className="mb-6"
          />

          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Annual Income</label>
              <input
                type="number"
                placeholder="85000"
                className="w-full border border-slate-300 rounded-lg px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Monthly Debts</label>
              <input
                type="number"
                placeholder="450"
                className="w-full border border-slate-300 rounded-lg px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Down Payment Available</label>
              <input
                type="number"
                placeholder="50000"
                className="w-full border border-slate-300 rounded-lg px-3 py-2"
              />
            </div>
          </div>

          <div className="bg-blue-50 p-4 rounded-lg">
            <h4 className="font-bold text-blue-800 mb-2">Your Price Range</h4>
            <p className="text-2xl font-bold text-blue-600">$275,000 - $320,000</p>
            <p className="text-sm text-blue-700 mt-1">Monthly Payment: ~$2,150</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center mb-4">
            <Home className="h-6 w-6 text-purple-600 mr-2" />
            <h3 className="text-xl font-bold">Compare Homes</h3>
          </div>

          <ScriptureQuote 
            verse="Plans succeed with wise counsel."
            reference="Proverbs 20:18"
            className="mb-6"
          />

          <div className="space-y-4">
            <div className="border border-slate-200 rounded-lg p-4">
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-bold">123 Maple Street</h4>
                <span className="text-lg font-bold text-green-600">$285,000</span>
              </div>
              <p className="text-sm text-slate-600 mb-3">3 bed, 2 bath • 1,450 sq ft</p>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>Payment: $2,145/mo</div>
                <div>Schools: 8.5/10</div>
                <div>Commute: 22 min</div>
                <div>Property Tax: $3,420/yr</div>
              </div>
            </div>

            <div className="border border-slate-200 rounded-lg p-4">
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-bold">456 Oak Avenue</h4>
                <span className="text-lg font-bold text-green-600">$310,000</span>
              </div>
              <p className="text-sm text-slate-600 mb-3">3 bed, 2.5 bath • 1,620 sq ft</p>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>Payment: $2,315/mo</div>
                <div>Schools: 9.1/10</div>
                <div>Commute: 18 min</div>
                <div>Property Tax: $3,720/yr</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center mb-4">
          <MapPin className="h-6 w-6 text-blue-600 mr-2" />
          <h3 className="text-xl font-bold">Neighborhood Analysis</h3>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="bg-green-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-3">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <h4 className="font-bold text-slate-800 mb-2">Safety Score</h4>
            <p className="text-2xl font-bold text-green-600">8.7/10</p>
            <p className="text-sm text-slate-600">Low crime rate</p>
          </div>
          <div className="text-center">
            <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-3">
              <TrendingUp className="h-8 w-8 text-blue-600" />
            </div>
            <h4 className="font-bold text-slate-800 mb-2">Home Values</h4>
            <p className="text-2xl font-bold text-blue-600">+4.2%</p>
            <p className="text-sm text-slate-600">Annual growth</p>
          </div>
          <div className="text-center">
            <div className="bg-purple-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-3">
              <Award className="h-8 w-8 text-purple-600" />
            </div>
            <h4 className="font-bold text-slate-800 mb-2">Amenities</h4>
            <p className="text-2xl font-bold text-purple-600">9.1/10</p>
            <p className="text-sm text-slate-600">Parks, dining, shopping</p>
          </div>
        </div>
      </div>
    </div>
  );

  const FinancingDashboard = () => (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-slate-800 mb-2">Financing Workspace</h2>
        <p className="text-slate-600">Streamlined pre-approval to closing process</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center mb-4">
              <FileText className="h-6 w-6 text-blue-600 mr-2" />
              <h3 className="text-xl font-bold">Pre-Approval Process</h3>
            </div>

            <ScriptureQuote 
              verse="Commit to the Lord whatever you do."
              reference="Proverbs 16:3"
              className="mb-6"
            />

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                <div className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  <span className="font-medium">Income Verification</span>
                </div>
                <span className="text-green-600 text-sm">Complete</span>
              </div>
              <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                <div className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  <span className="font-medium">Credit Check</span>
                </div>
                <span className="text-green-600 text-sm">Score: 758</span>
              </div>
              <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                <div className="flex items-center">
                  <Clock className="h-5 w-5 text-blue-500 mr-3" />
                  <span className="font-medium">Asset Documentation</span>
                </div>
                <span className="text-blue-600 text-sm">In Progress</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center mb-4">
              <Upload className="h-6 w-6 text-purple-600 mr-2" />
              <h3 className="text-xl font-bold">Document Upload</h3>
            </div>

            <ScriptureQuote 
              verse="Whatever you do, work at it with all your heart."
              reference="Colossians 3:23"
              className="mb-6"
            />

            <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center">
              <Upload className="h-12 w-12 text-slate-400 mx-auto mb-4" />
              <p className="text-slate-600 mb-2">Drag and drop files here or click to browse</p>
              <p className="text-sm text-slate-500">Supported: PDF, JPG, PNG (Max 10MB)</p>
              <button className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">
                Choose Files
              </button>
            </div>

            <div className="mt-6 space-y-3">
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <div className="flex items-center">
                  <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                  <span className="text-sm">Tax Returns (2 years)</span>
                </div>
                <span className="text-green-600 text-xs">Uploaded</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <div className="flex items-center">
                  <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                  <span className="text-sm">Bank Statements</span>
                </div>
                <span className="text-green-600 text-xs">Uploaded</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                <div className="flex items-center">
                  <Clock className="h-4 w-4 text-yellow-500 mr-2" />
                  <span className="text-sm">Employment Letter</span>
                </div>
                <span className="text-yellow-600 text-xs">Pending</span>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center mb-4">
              <Clock className="h-6 w-6 text-orange-600 mr-2" />
              <h3 className="text-lg font-bold">Milestone Timeline</h3>
            </div>

            <div className="space-y-4">
              <div className="flex items-center">
                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center mr-3">
                  <CheckCircle className="h-4 w-4 text-white" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-slate-800">Pre-Qualification</p>
                  <p className="text-xs text-slate-500">Completed 3 days ago</p>
                </div>
              </div>
              <div className="flex items-center">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center mr-3">
                  <Clock className="h-4 w-4 text-white" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-slate-800">Disclosures Ack</p>
                  <p className="text-xs text-slate-500">In progress</p>
                </div>
              </div>
              <div className="flex items-center">
                <div className="w-8 h-8 bg-slate-300 rounded-full flex items-center justify-center mr-3">
                  <Clock className="h-4 w-4 text-slate-500" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-slate-500">Docs Submitted</p>
                  <p className="text-xs text-slate-400">Pending</p>
                </div>
              </div>
              <div className="flex items-center">
                <div className="w-8 h-8 bg-slate-300 rounded-full flex items-center justify-center mr-3">
                  <Clock className="h-4 w-4 text-slate-500" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-slate-500">Underwriting</p>
                  <p className="text-xs text-slate-400">Pending</p>
                </div>
              </div>
              <div className="flex items-center">
                <div className="w-8 h-8 bg-slate-300 rounded-full flex items-center justify-center mr-3">
                  <Clock className="h-4 w-4 text-slate-500" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-slate-500">Clear to Close</p>
                  <p className="text-xs text-slate-400">Pending</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center mb-4">
              <FileText className="h-6 w-6 text-green-600 mr-2" />
              <h3 className="text-lg font-bold">Conditions</h3>
            </div>

            <ScriptureQuote 
              verse="Let us not grow weary in doing good."
              reference="Galatians 6:9"
              className="mb-4 text-sm"
            />

            <div className="space-y-3">
              <div className="p-3 bg-yellow-50 rounded-lg">
                <p className="font-medium text-yellow-800 text-sm">Income Verification</p>
                <p className="text-yellow-700 text-xs">Provide recent pay stub</p>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="font-medium text-blue-800 text-sm">Property Appraisal</p>
                <p className="text-blue-700 text-xs">Scheduled for next Tuesday</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center mb-4">
              <Award className="h-6 w-6 text-purple-600 mr-2" />
              <h3 className="text-lg font-bold">Loan Options</h3>
            </div>

            <div className="space-y-3">
              <div className="p-3 border border-green-200 bg-green-50 rounded-lg">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-medium text-green-800">Conventional 30-Year</span>
                  <span className="text-green-600 font-bold">7.25%</span>
                </div>
                <p className="text-green-700 text-xs">Best rate for your profile</p>
              </div>
              <div className="p-3 border border-slate-200 rounded-lg">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-medium">FHA 30-Year</span>
                  <span className="font-bold">7.45%</span>
                </div>
                <p className="text-slate-600 text-xs">Lower down payment option</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 bg-blue-50 rounded-xl p-6">
        <div className="text-center">
          <h3 className="text-xl font-bold text-blue-800 mb-2">Ready for Closing?</h3>
          <ScriptureQuote 
            verse="The Lord bless you and keep you."
            reference="Numbers 6:24"
            className="mb-4"
          />
          <p className="text-blue-700 mb-4">Your loan is progressing well. We'll guide you through each step to closing day.</p>
          <button className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors">
            View Closing Checklist
          </button>
        </div>
      </div>
    </div>
  );

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'investor':
        return <InvestorDashboard />;
      case 'homebuyer':
        return <HomeBuyerDashboard />;
      case 'financing':
        return <FinancingDashboard />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navigation />
      {renderActiveTab()}
    </div>
  );
};

export default HavenMindApp;
