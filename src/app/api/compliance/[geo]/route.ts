import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

interface ComplianceResponse {
  success: boolean
  data?: {
    geo: string
    shortTermRental: {
      isAllowed: boolean
      regulations: {
        registrationRequired: boolean
        maxRentalDays: number
        occupancyLimits: string
        taxRequirements: string[]
      }
      restrictions: string[]
      summary: string
      lastUpdated: string
    }
    zoning: {
      overlays: Array<{
        type: string
        description: string
        impact: 'low' | 'medium' | 'high'
      }>
    }
    hoa: {
      hasHOA: boolean
      restrictions: string[]
      approvalRequired: boolean[]
      fees: {
        average: number
        range: string
      }
    }
    buildingCodes: {
    upcomingChanges: Array<{
        effectiveDate: string
        description: string
        impact: string
      }>
      currentRequirements: string[]
    }
    environmental: {
      floodZone: boolean
      coastalZone: boolean
      historicDistrict: boolean
      requirements: string[]
    }
    overallCompliance: {
      score: number
      riskLevel: 'low' | 'medium' | 'high'
      recommendations: string[]
    }
    sources: Array<{
      type: string
      url?: string
      description: string
    }>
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

    // Try to get real compliance data
    const complianceData = await db.compliance.findMany({
      where: { geo },
      orderBy: { lastUpdated: 'desc' }
    })

    const regulatoryEvents = await db.regulatoryEvent.findMany({
      where: { jurisdiction: geo },
      orderBy: { effectiveAt: 'desc' }
    })

    // If no real data exists, return comprehensive mock data
    if (complianceData.length === 0 && regulatoryEvents.length === 0) {
      const mockResponse = generateMockComplianceData(geo)
      return NextResponse.json(mockResponse)
    }

    // Process real data
    const processedData = await processComplianceData(complianceData, regulatoryEvents, geo)
    
    return NextResponse.json(processedData)

  } catch (error) {
    console.error('Error in compliance API:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    }, { status: 500 })
  }
}

function generateMockComplianceData(geo: string): ComplianceResponse {
  // Generate realistic mock compliance data
  const isUrban = geo.length === 5 // Urban area heuristic
  const strAllowed = Math.random() > 0.3 // 70% chance STR is allowed
  
  return {
    success: true,
    data: {
      geo,
      shortTermRental: {
        isAllowed: strAllowed,
        regulations: {
          registrationRequired: strAllowed,
          maxRentalDays: strAllowed ? Math.random() > 0.5 ? 180 : 365 : 0,
          occupancyLimits: strAllowed ? 'Maximum 2 adults per bedroom' : 'Not permitted',
          taxRequirements: strAllowed ? 
            ['Transient occupancy tax required', 'Business license required'] : 
            ['Short-term rentals prohibited']
        },
        restrictions: strAllowed ? 
          [
            'Primary residence requirement',
            'Noise restrictions after 10 PM',
            'Parking requirements',
            'Maximum occupancy limits'
          ] : 
          [
            'Short-term rentals not permitted in residential zones',
            'Violations subject to fines up to $1,000 per day'
          ],
        summary: strAllowed ?
          `Short-term rentals are permitted in ${geo} with registration and tax requirements. Maximum rental period applies.` :
          `Short-term rentals are prohibited in ${geo} for residential properties under current zoning.`,
        lastUpdated: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString()
      },
      zoning: {
        overlays: [
          {
            type: 'Historic District',
            description: 'Additional restrictions on property modifications',
            impact: Math.random() > 0.5 ? 'high' : 'medium'
          },
          {
            type: 'Flood Zone',
            description: 'Building elevation requirements apply',
            impact: Math.random() > 0.7 ? 'high' : 'medium'
          },
          {
            type: 'Design Review',
            description: 'Architectural review required for exterior changes',
            impact: 'medium'
          }
        ]
      },
      hoa: {
        hasHOA: Math.random() > 0.4,
        restrictions: Math.random() > 0.4 ? [
          'Exterior modifications require approval',
          'Rental restrictions may apply',
          'Pet restrictions',
          'Parking regulations',
          'Architectural guidelines'
        ] : [],
        approvalRequired: Math.random() > 0.4 ? 
          ['Exterior changes', 'Fence installation', 'Major landscaping'] : 
          [],
        fees: {
          average: Math.round((Math.random() * 300 + 100) * 10) / 10,
          range: '$50 - $500 monthly'
        }
      },
      buildingCodes: {
        upcomingChanges: [
          {
            effectiveDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            description: 'Updated energy efficiency requirements',
            impact: 'New construction and major renovations will require higher efficiency ratings'
          },
          {
            effectiveDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            description: 'Electric vehicle charging infrastructure requirements',
            impact: 'New construction must include EV charging capability'
          }
        ],
        currentRequirements: [
          'All construction requires building permits',
          'Electrical work must be performed by licensed contractors',
          'Plumbing must meet current IPC standards',
          'Energy efficiency requirements apply to all renovations'
        ]
      },
      environmental: {
        floodZone: Math.random() > 0.6,
        coastalZone: Math.random() > 0.8,
        historicDistrict: Math.random() > 0.5,
        requirements: Math.random() > 0.6 ? 
          [
            'Elevation certificate required',
            'Flood insurance mandatory',
            'Building materials must meet flood resistance standards'
          ] : 
          [
            'Standard building codes apply',
            'No special environmental restrictions'
          ]
      },
      overallCompliance: {
        score: Math.round((Math.random() * 40 + 60) * 10) / 10, // 60-100
        riskLevel: Math.random() > 0.7 ? 'low' : Math.random() > 0.3 ? 'medium' : 'high',
        recommendations: [
          'Verify current zoning regulations before purchasing',
          'Check for upcoming regulatory changes',
          'Consider consulting with local planning department',
          'Review HOA restrictions if applicable',
          'Ensure compliance with rental regulations'
        ]
      },
      sources: [
        {
          type: 'Municipal Code',
          url: `https://example.com/${geo}/code`,
          description: 'Official municipal zoning and rental regulations'
        },
        {
          type: 'Planning Department',
          url: `https://example.com/${geo}/planning`,
          description: 'Local planning and zoning information'
        },
        {
          type: 'Building Department',
          description: 'Building codes and permit requirements'
        }
      ],
      lastUpdated: new Date().toISOString()
    }
  }
}

async function processComplianceData(complianceData: any[], regulatoryEvents: any[], geo: string): Promise<ComplianceResponse> {
  // This would contain actual data processing logic
  // For now, return mock data structure that would be replaced with real processing
  return generateMockComplianceData(geo)
}