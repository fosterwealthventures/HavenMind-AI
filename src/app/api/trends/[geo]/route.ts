import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

interface TrendsResponse {
  success: boolean
  data?: {
    geo: string
    permits: {
      totalPermits: number
      residentialPermits: number
      commercialPermits: number
      trend: 'increasing' | 'decreasing' | 'stable'
      yearOverYearChange: number
      topPermitTypes: Array<{
        type: string
        count: number
        percentage: number
      }>
    }
    businessOpenings: {
      newBusinesses: number
      closedBusinesses: number
      netChange: number
      trend: 'growing' | 'declining' | 'stable'
      topCategories: Array<{
        category: string
        netChange: number
      }>
    }
    schools: {
      averageRating: number
      ratingTrend: 'improving' | 'declining' | 'stable'
      topSchools: Array<{
        name: string
        rating: number
        type: 'elementary' | 'middle' | 'high'
      }>
    }
    crime: {
      overallRate: number
      trend: 'decreasing' | 'increasing' | 'stable'
      yearOverYearChange: number
      crimeTypes: Array<{
        type: string
        rate: number
        change: number
      }>
    }
    gentrificationIndicators: {
      overallScore: number
      momentum: 'strong' | 'moderate' | 'weak' | 'none'
      keyFactors: Array<{
        factor: string
        score: number
        trend: string
      }>
    }
    summary: string
    lastUpdated: string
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

    // Try to get real data from regulatory events and other sources
    const regulatoryEvents = await db.regulatoryEvent.findMany({
      where: { jurisdiction: geo },
      orderBy: { effectiveAt: 'desc' },
      take: 50
    })

    // If no real data exists, return comprehensive mock data
    if (regulatoryEvents.length === 0) {
      const mockResponse = generateMockTrendsData(geo)
      return NextResponse.json(mockResponse)
    }

    // Process real data (this would be enhanced with actual data processing logic)
    const processedData = processRealData(regulatoryEvents, geo)
    
    return NextResponse.json(processedData)

  } catch (error) {
    console.error('Error in trends API:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    }, { status: 500 })
  }
}

function generateMockTrendsData(geo: string): TrendsResponse {
  // Generate realistic mock data based on geo characteristics
  const isUrban = geo.length === 5 // ZIP code heuristic for urban areas
  const basePermitCount = isUrban ? 150 : 45
  const baseBusinessCount = isUrban ? 200 : 50
  
  return {
    success: true,
    data: {
      geo,
      permits: {
        totalPermits: basePermitCount + Math.round((Math.random() - 0.5) * 40),
        residentialPermits: Math.round(basePermitCount * 0.7),
        commercialPermits: Math.round(basePermitCount * 0.3),
        trend: Math.random() > 0.3 ? 'increasing' : 'stable',
        yearOverYearChange: Math.round((Math.random() * 20 - 5) * 10) / 10,
        topPermitTypes: [
          { type: 'Single Family', count: Math.round(basePermitCount * 0.4), percentage: 40 },
          { type: 'Multi-Family', count: Math.round(basePermitCount * 0.25), percentage: 25 },
          { type: 'Commercial', count: Math.round(basePermitCount * 0.2), percentage: 20 },
          { type: 'Renovation', count: Math.round(basePermitCount * 0.15), percentage: 15 }
        ]
      },
      businessOpenings: {
        newBusinesses: baseBusinessCount + Math.round((Math.random() - 0.5) * 30),
        closedBusinesses: Math.round(baseBusinessCount * 0.15),
        netChange: baseBusinessCount - Math.round(baseBusinessCount * 0.15) + Math.round((Math.random() - 0.5) * 20),
        trend: Math.random() > 0.3 ? 'growing' : 'stable',
        topCategories: [
          { category: 'Retail', netChange: Math.round((Math.random() - 0.3) * 20) },
          { category: 'Food Service', netChange: Math.round((Math.random() - 0.2) * 15) },
          { category: 'Professional Services', netChange: Math.round((Math.random() - 0.1) * 12) },
          { category: 'Healthcare', netChange: Math.round((Math.random() - 0.4) * 8) }
        ]
      },
      schools: {
        averageRating: 7.2 + (Math.random() - 0.5) * 1.5,
        ratingTrend: Math.random() > 0.4 ? 'improving' : 'stable',
        topSchools: [
          { name: `${geo} Elementary`, rating: 8.1 + (Math.random() - 0.5) * 1, type: 'elementary' },
          { name: `${geo} Middle School`, rating: 7.8 + (Math.random() - 0.5) * 1.2, type: 'middle' },
          { name: `${geo} High School`, rating: 7.5 + (Math.random() - 0.5) * 1.5, type: 'high' }
        ]
      },
      crime: {
        overallRate: 25 + (Math.random() - 0.5) * 15,
        trend: Math.random() > 0.6 ? 'decreasing' : 'stable',
        yearOverYearChange: Math.round((Math.random() * 10 - 5) * 10) / 10,
        crimeTypes: [
          { type: 'Property Crime', rate: 18 + (Math.random() - 0.5) * 8, change: Math.round((Math.random() * 8 - 4) * 10) / 10 },
          { type: 'Violent Crime', rate: 4 + (Math.random() - 0.5) * 2, change: Math.round((Math.random() * 4 - 2) * 10) / 10 },
          { type: 'Theft', rate: 12 + (Math.random() - 0.5) * 6, change: Math.round((Math.random() * 6 - 3) * 10) / 10 }
        ]
      },
      gentrificationIndicators: {
        overallScore: Math.round((Math.random() * 100) * 10) / 10,
        momentum: ['strong', 'moderate', 'weak', 'none'][Math.floor(Math.random() * 4)] as 'strong' | 'moderate' | 'weak' | 'none',
        keyFactors: [
          { factor: 'Property Values', score: Math.round((Math.random() * 100) * 10) / 10, trend: 'increasing' },
          { factor: 'New Development', score: Math.round((Math.random() * 100) * 10) / 10, trend: 'increasing' },
          { factor: 'Business Growth', score: Math.round((Math.random() * 100) * 10) / 10, trend: Math.random() > 0.5 ? 'increasing' : 'stable' },
          { factor: 'School Quality', score: Math.round((Math.random() * 100) * 10) / 10, trend: Math.random() > 0.6 ? 'improving' : 'stable' }
        ]
      },
      summary: generateSummary(geo),
      lastUpdated: new Date().toISOString()
    }
  }
}

function processRealData(regulatoryEvents: any[], geo: string): TrendsResponse {
  // This would contain actual data processing logic
  // For now, we'll use the mock data structure but would integrate with real data sources
  return generateMockTrendsData(geo)
}

function generateSummary(geo: string): string {
  const summaries = [
    `${geo} shows positive development trends with increasing construction permits and business growth. The area demonstrates moderate gentrification potential with improving school ratings.`,
    `The ${geo} area displays stable market conditions with balanced permit activity and business dynamics. Crime rates are trending downward, contributing to neighborhood attractiveness.`,
    `${geo} exhibits strong growth momentum with significant new development and business expansion. School ratings are improving, making the area increasingly desirable for families.`,
    `Market conditions in ${geo} are evolving with moderate development activity and business sector changes. The area shows potential for future growth based on current indicators.`
  ]
  
  return summaries[Math.floor(Math.random() * summaries.length)]
}