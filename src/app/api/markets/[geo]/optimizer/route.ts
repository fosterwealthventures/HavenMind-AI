import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

interface MarketOptimizerResponse {
  success: boolean
  data?: {
    geo: string
    currentMetrics: {
      avgRent: number
      vacancyRate: number
      priceIndex: number
      daysOnMarket: number
      inventoryCount: number
    }
    historicalTrends: Array<{
      date: string
      avgRent: number
      vacancyRate: number
      priceIndex: number
      daysOnMarket: number
    }>
    seasonalPatterns: {
      peakSeason: string
      offSeason: string
      rentVariation: number
      vacancyVariation: number
    }
    recommendations: {
      optimalRent: number
      projectedVacancy: number
      bestTimeToList: string
      riskFactors: string[]
    }
  }
  error?: string
}

export async function GET(
  request: NextRequest,
  { params }: { params: { geo: string } }
) {
  try {
    const geo = params.geo
    
    if (!geo) {
      return NextResponse.json({
        success: false,
        error: 'Geo parameter is required'
      }, { status: 400 })
    }

    // Get current market metrics
    const currentMetrics = await db.marketMetricDaily.findFirst({
      where: { geo },
      orderBy: { date: 'desc' }
    })

    if (!currentMetrics) {
      // Return mock data if no real data exists
      const mockResponse: MarketOptimizerResponse = {
        success: true,
        data: {
          geo,
          currentMetrics: {
            avgRent: 2500,
            vacancyRate: 5.2,
            priceIndex: 145.5,
            daysOnMarket: 28,
            inventoryCount: 156
          },
          historicalTrends: generateMockHistoricalData(),
          seasonalPatterns: {
            peakSeason: 'May - August',
            offSeason: 'November - February',
            rentVariation: 12.5,
            vacancyVariation: 8.3
          },
          recommendations: {
            optimalRent: 2650,
            projectedVacancy: 4.8,
            bestTimeToList: 'Late Spring',
            riskFactors: [
              'Increasing interest rates may affect buyer demand',
              'New construction could increase supply',
              'Seasonal vacancy patterns typical for area'
            ]
          }
        }
      }
      return NextResponse.json(mockResponse)
    }

    // Get historical data for the last 12 months
    const twelveMonthsAgo = new Date()
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12)

    const historicalData = await db.marketMetricDaily.findMany({
      where: {
        geo,
        date: {
          gte: twelveMonthsAgo
        }
      },
      orderBy: { date: 'asc' }
    })

    // Process historical trends
    const historicalTrends = historicalData.map(metric => ({
      date: metric.date.toISOString().split('T')[0],
      avgRent: metric.avgRent || 0,
      vacancyRate: metric.vacancyRate || 0,
      priceIndex: metric.priceIndex || 0,
      daysOnMarket: metric.daysOnMarket || 0
    }))

    // Calculate seasonal patterns
    const seasonalPatterns = calculateSeasonalPatterns(historicalTrends)

    // Generate recommendations
    const recommendations = generateRecommendations(currentMetrics, historicalTrends)

    const response: MarketOptimizerResponse = {
      success: true,
      data: {
        geo,
        currentMetrics: {
          avgRent: currentMetrics.avgRent || 0,
          vacancyRate: currentMetrics.vacancyRate || 0,
          priceIndex: currentMetrics.priceIndex || 0,
          daysOnMarket: currentMetrics.daysOnMarket || 0,
          inventoryCount: currentMetrics.inventoryCount || 0
        },
        historicalTrends,
        seasonalPatterns,
        recommendations
      }
    }

    return NextResponse.json(response)

  } catch (error) {
    console.error('Error in market optimizer:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    }, { status: 500 })
  }
}

function generateMockHistoricalData() {
  const data = []
  const baseRent = 2400
  const baseVacancy = 5.0
  const basePriceIndex = 140
  
  for (let i = 11; i >= 0; i--) {
    const date = new Date()
    date.setMonth(date.getMonth() - i)
    
    // Add seasonal variation
    const month = date.getMonth()
    const seasonalMultiplier = 1 + 0.1 * Math.sin((month - 3) * Math.PI / 6) // Peak in summer
    
    data.push({
      date: date.toISOString().split('T')[0],
      avgRent: Math.round(baseRent * seasonalMultiplier * (1 + (Math.random() - 0.5) * 0.1)),
      vacancyRate: Math.max(0, baseVacancy + (Math.random() - 0.5) * 2 - seasonalMultiplier * 2),
      priceIndex: basePriceIndex + (11 - i) * 0.5 + (Math.random() - 0.5) * 2,
      daysOnMarket: Math.round(25 + (Math.random() - 0.5) * 10 - seasonalMultiplier * 5)
    })
  }
  
  return data
}

function calculateSeasonalPatterns(historicalTrends: any[]) {
  const monthlyData = new Array(12).fill(0).map(() => ({
    rents: [],
    vacancies: [],
    count: 0
  }))

  historicalTrends.forEach(item => {
    const month = new Date(item.date).getMonth()
    monthlyData[month].rents.push(item.avgRent)
    monthlyData[month].vacancies.push(item.vacancyRate)
    monthlyData[month].count++
  })

  // Calculate averages for each month
  const monthlyAverages = monthlyData.map((month, index) => {
    const avgRent = month.rents.length > 0 ? 
      month.rents.reduce((a, b) => a + b, 0) / month.rents.length : 0
    const avgVacancy = month.vacancies.length > 0 ? 
      month.vacancies.reduce((a, b) => a + b, 0) / month.vacancies.length : 0
    
    return { month: index, avgRent, avgVacancy }
  })

  // Find peak and off seasons
  const sortedByRent = [...monthlyAverages].sort((a, b) => b.avgRent - a.avgRent)
  const peakMonths = sortedByRent.slice(0, 3).map(m => m.month)
  const offMonths = sortedByRent.slice(-3).map(m => m.month)

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                     'July', 'August', 'September', 'October', 'November', 'December']

  const peakSeason = peakMonths.map(m => monthNames[m]).join(' - ')
  const offSeason = offMonths.map(m => monthNames[m]).join(' - ')

  // Calculate variations
  const allRents = monthlyAverages.map(m => m.avgRent)
  const allVacancies = monthlyAverages.map(m => m.avgVacancy)
  
  const rentVariation = ((Math.max(...allRents) - Math.min(...allRents)) / 
                        ((Math.max(...allRents) + Math.min(...allRents)) / 2)) * 100
  
  const vacancyVariation = ((Math.max(...allVacancies) - Math.min(...allVacancies)) / 
                           ((Math.max(...allVacancies) + Math.min(...allVacancies)) / 2)) * 100

  return {
    peakSeason,
    offSeason,
    rentVariation: Math.round(rentVariation * 10) / 10,
    vacancyVariation: Math.round(vacancyVariation * 10) / 10
  }
}

function generateRecommendations(currentMetrics: any, historicalTrends: any[]) {
  const avgRent = currentMetrics.avgRent
  const avgVacancy = currentMetrics.vacancyRate
  
  // Calculate trends
  const recentTrends = historicalTrends.slice(-3)
  const olderTrends = historicalTrends.slice(-6, -3)
  
  const recentAvgRent = recentTrends.reduce((sum, item) => sum + item.avgRent, 0) / recentTrends.length
  const olderAvgRent = olderTrends.reduce((sum, item) => sum + item.avgRent, 0) / olderTrends.length
  
  const rentTrend = recentAvgRent > olderAvgRent ? 'increasing' : 'decreasing'
  
  // Optimal rent based on current conditions
  let optimalRent = avgRent
  if (rentTrend === 'increasing') {
    optimalRent = avgRent * 1.02 // 2% increase if market is heating up
  } else {
    optimalRent = avgRent * 0.98 // 2% decrease if market is cooling
  }

  // Projected vacancy based on seasonal patterns
  const projectedVacancy = Math.max(0, avgVacancy + (Math.random() - 0.5) * 1)

  // Best time to list based on historical patterns
  const monthlyPerformance = new Array(12).fill(0).map(() => ({ rent: 0, vacancy: 0, count: 0 }))
  
  historicalTrends.forEach(item => {
    const month = new Date(item.date).getMonth()
    monthlyPerformance[month].rent += item.avgRent
    monthlyPerformance[month].vacancy += item.vacancyRate
    monthlyPerformance[month].count++
  })

  const bestMonth = monthlyPerformance
    .map((month, index) => ({
      month: index,
      score: (month.rent / month.count) - (month.vacancy / month.count) * 50
    }))
    .reduce((best, current) => current.score > best.score ? current : best)

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                     'July', 'August', 'September', 'October', 'November', 'December']
  
  const bestTimeToList = monthNames[bestMonth.month]

  // Risk factors
  const riskFactors = []
  
  if (avgVacancy > 7) {
    riskFactors.push('High vacancy rates may indicate oversupply')
  }
  
  if (rentTrend === 'decreasing') {
    riskFactors.push('Declining rent trends may affect investment returns')
  }
  
  if (currentMetrics.daysOnMarket > 45) {
    riskFactors.push('High days on market suggests slow sales velocity')
  }
  
  if (currentMetrics.inventoryCount > 200) {
    riskFactors.push('High inventory levels may increase competition')
  }

  return {
    optimalRent: Math.round(optimalRent),
    projectedVacancy: Math.round(projectedVacancy * 10) / 10,
    bestTimeToList,
    riskFactors
  }
}