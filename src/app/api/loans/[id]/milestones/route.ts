import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

interface MilestonesResponse {
  success: boolean
  data?: {
    milestones: Array<{
      id: string
      name: string
      description: string
      state: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'WAIVED' | 'CANCELLED'
      dueAt?: string
      completedAt?: string
      order: number
      daysUntilDue?: number
      isOverdue: boolean
    }>
    progress: {
      completed: number
      total: number
      percentage: number
    }
    timeline: {
      startedAt: string
      estimatedCompletion?: string
      actualCompletion?: string
      status: 'on_track' | 'ahead' | 'delayed' | 'completed'
    }
  }
  error?: string
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const loanId = params.id
    
    if (!loanId) {
      return NextResponse.json({
        success: false,
        error: 'Loan ID is required'
      }, { status: 400 })
    }

    // Get loan milestones
    const milestones = await db.milestone.findMany({
      where: { loanId },
      orderBy: { order: 'asc' }
    })

    if (milestones.length === 0) {
      return NextResponse.json({
        success: false,
        error: 'No milestones found for this loan'
      }, { status: 404 })
    }

    const now = new Date()
    
    // Process milestones with additional calculations
    const processedMilestones = milestones.map(milestone => {
      const dueAt = milestone.dueAt ? new Date(milestone.dueAt) : null
      const completedAt = milestone.completedAt ? new Date(milestone.completedAt) : null
      const daysUntilDue = dueAt ? Math.ceil((dueAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)) : null
      const isOverdue = dueAt && now > dueAt && milestone.state !== 'COMPLETED'

      return {
        id: milestone.id,
        name: milestone.name,
        description: milestone.description,
        state: milestone.state,
        dueAt: dueAt?.toISOString(),
        completedAt: completedAt?.toISOString(),
        order: milestone.order,
        daysUntilDue: daysUntilDue !== null ? daysUntilDue : undefined,
        isOverdue
      }
    })

    // Calculate progress
    const completedMilestones = milestones.filter(m => m.state === 'COMPLETED').length
    const totalMilestones = milestones.length
    const percentage = totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0

    // Calculate timeline status
    const firstMilestone = milestones[0]
    const lastMilestone = milestones[milestones.length - 1]
    const startedAt = firstMilestone?.createdAt || new Date()
    
    let timelineStatus: 'on_track' | 'ahead' | 'delayed' | 'completed' = 'on_track'
    let estimatedCompletion, actualCompletion

    if (percentage === 100) {
      timelineStatus = 'completed'
      actualCompletion = lastMilestone?.completedAt?.toISOString()
    } else {
      // Check if any overdue milestones
      const hasOverdue = processedMilestones.some(m => m.isOverdue)
      if (hasOverdue) {
        timelineStatus = 'delayed'
      }

      // Estimate completion based on current progress
      if (completedMilestones > 0) {
        const timeElapsed = now.getTime() - new Date(startedAt).getTime()
        const averageTimePerMilestone = timeElapsed / completedMilestones
        const remainingMilestones = totalMilestones - completedMilestones
        const estimatedTimeToComplete = averageTimePerMilestone * remainingMilestones
        estimatedCompletion = new Date(now.getTime() + estimatedTimeToComplete).toISOString()
      }

      // Check if ahead of schedule
      const onTrackMilestones = milestones.filter((m, index) => {
        const expectedCompletion = new Date(startedAt.getTime() + (index + 1) * averageTimePerMilestone)
        return m.state === 'COMPLETED' && m.completedAt && new Date(m.completedAt) <= expectedCompletion
      })

      if (onTrackMilestones.length > completedMilestones * 0.8) {
        timelineStatus = 'ahead'
      }
    }

    const response: MilestonesResponse = {
      success: true,
      data: {
        milestones: processedMilestones,
        progress: {
          completed: completedMilestones,
          total: totalMilestones,
          percentage
        },
        timeline: {
          startedAt: startedAt.toISOString(),
          estimatedCompletion,
          actualCompletion,
          status: timelineStatus
        }
      }
    }

    return NextResponse.json(response)

  } catch (error) {
    console.error('Error fetching loan milestones:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    }, { status: 500 })
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const loanId = params.id
    const body = await request.json()
    
    if (!loanId) {
      return NextResponse.json({
        success: false,
        error: 'Loan ID is required'
      }, { status: 400 })
    }

    const { milestoneId, state, notes } = body

    if (!milestoneId || !state) {
      return NextResponse.json({
        success: false,
        error: 'Milestone ID and state are required'
      }, { status: 400 })
    }

    // Verify milestone belongs to loan
    const milestone = await db.milestone.findFirst({
      where: { 
        id: milestoneId,
        loanId 
      }
    })

    if (!milestone) {
      return NextResponse.json({
        success: false,
        error: 'Milestone not found for this loan'
      }, { status: 404 })
    }

    // Update milestone
    const updateData: any = { state }
    
    if (state === 'COMPLETED') {
      updateData.completedAt = new Date()
    } else if (state === 'IN_PROGRESS') {
      // If moving to in progress, clear completion date
      updateData.completedAt = null
    }

    const updatedMilestone = await db.milestone.update({
      where: { id: milestoneId },
      data: updateData
    })

    // If this is the first milestone being completed, update loan status
    if (state === 'COMPLETED' && milestone.order === 1) {
      await db.loan.update({
        where: { id: loanId },
        data: { status: 'DISCLOSURES_ACK' }
      })
    }

    // Check if all milestones are completed
    const allMilestones = await db.milestone.findMany({
      where: { loanId }
    })

    const allCompleted = allMilestones.every(m => m.state === 'COMPLETED')
    
    if (allCompleted) {
      await db.loan.update({
        where: { id: loanId },
        data: { status: 'FUNDED', closedAt: new Date() }
      })
    }

    return NextResponse.json({
      success: true,
      data: {
        milestone: {
          id: updatedMilestone.id,
          name: updatedMilestone.name,
          state: updatedMilestone.state,
          completedAt: updatedMilestone.completedAt?.toISOString()
        },
        message: 'Milestone updated successfully'
      }
    })

  } catch (error) {
    console.error('Error updating milestone:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    }, { status: 500 })
  }
}