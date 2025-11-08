import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

interface ConditionsResponse {
  success: boolean
  data?: {
    conditions: Array<{
      id: string
      title: string
      description?: string
      category: string
      status: 'PENDING' | 'SATISFIED' | 'WAIVED' | 'CANCELLED'
      dueAt?: string
      completedAt?: string
      priority: 'high' | 'medium' | 'low'
      daysUntilDue?: number
      isOverdue: boolean
      assignedTo?: string
    }>
    summary: {
      total: number
      satisfied: number
      pending: number
      waived: number
      overdue: number
      highPriority: number
    }
    categories: Array<{
      name: string
      count: number
      completed: number
    }>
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

    // Get loan conditions
    const conditions = await db.condition.findMany({
      where: { loanId },
      orderBy: [
        { priority: 'desc' },
        { dueAt: 'asc' },
        { createdAt: 'asc' }
      ]
    })

    if (conditions.length === 0) {
      return NextResponse.json({
        success: false,
        error: 'No conditions found for this loan'
      }, { status: 404 })
    }

    const now = new Date()
    
    // Process conditions with additional calculations
    const processedConditions = conditions.map(condition => {
      const dueAt = condition.dueAt ? new Date(condition.dueAt) : null
      const completedAt = condition.completedAt ? new Date(condition.completedAt) : null
      const daysUntilDue = dueAt ? Math.ceil((dueAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)) : null
      const isOverdue = dueAt && now > dueAt && condition.status === 'PENDING'

      // Determine priority based on title/category if not explicitly set
      let priority = condition.priority as 'high' | 'medium' | 'low'
      if (!priority) {
        const highPriorityKeywords = ['credit', 'income', 'employment', 'appraisal', 'title']
        const mediumPriorityKeywords = ['insurance', 'verification', 'documentation']
        
        const titleLower = condition.title.toLowerCase()
        if (highPriorityKeywords.some(keyword => titleLower.includes(keyword))) {
          priority = 'high'
        } else if (mediumPriorityKeywords.some(keyword => titleLower.includes(keyword))) {
          priority = 'medium'
        } else {
          priority = 'low'
        }
      }

      return {
        id: condition.id,
        title: condition.title,
        description: condition.description,
        category: condition.category,
        status: condition.status,
        dueAt: dueAt?.toISOString(),
        completedAt: completedAt?.toISOString(),
        priority,
        daysUntilDue: daysUntilDue !== null ? daysUntilDue : undefined,
        isOverdue
      }
    })

    // Calculate summary statistics
    const total = conditions.length
    const satisfied = conditions.filter(c => c.status === 'SATISFIED').length
    const pending = conditions.filter(c => c.status === 'PENDING').length
    const waived = conditions.filter(c => c.status === 'WAIVED').length
    const overdue = processedConditions.filter(c => c.isOverdue).length
    const highPriority = processedConditions.filter(c => c.priority === 'high').length

    // Group by categories
    const categoryMap = new Map()
    processedConditions.forEach(condition => {
      const category = condition.category
      if (!categoryMap.has(category)) {
        categoryMap.set(category, { count: 0, completed: 0 })
      }
      categoryMap.get(category)!.count++
      if (condition.status === 'SATISFIED') {
        categoryMap.get(category)!.completed++
      }
    })

    const categories = Array.from(categoryMap.entries()).map(([name, data]) => ({
      name,
      count: data.count,
      completed: data.completed
    }))

    const response: ConditionsResponse = {
      success: true,
      data: {
        conditions: processedConditions,
        summary: {
          total,
          satisfied,
          pending,
          waived,
          overdue,
          highPriority
        },
        categories
      }
    }

    return NextResponse.json(response)

  } catch (error) {
    console.error('Error fetching loan conditions:', error)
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

    const { conditionId, status, notes, satisfiedBy } = body

    if (!conditionId || !status) {
      return NextResponse.json({
        success: false,
        error: 'Condition ID and status are required'
      }, { status: 400 })
    }

    // Verify condition belongs to loan
    const condition = await db.condition.findFirst({
      where: { 
        id: conditionId,
        loanId 
      }
    })

    if (!condition) {
      return NextResponse.json({
        success: false,
        error: 'Condition not found for this loan'
      }, { status: 404 })
    }

    // Update condition
    const updateData: any = { status }
    
    if (status === 'SATISFIED') {
      updateData.completedAt = new Date()
    } else if (status === 'PENDING') {
      // If moving back to pending, clear completion date
      updateData.completedAt = null
    }

    const updatedCondition = await db.condition.update({
      where: { id: conditionId },
      data: updateData
    })

    // Log condition update (would integrate with event logging system)
    console.log(`Condition ${conditionId} updated to ${status} for loan ${loanId}`)

    // Check if all conditions are satisfied (for conditional approval)
    if (status === 'SATISFIED') {
      const allConditions = await db.condition.findMany({
        where: { loanId }
      })

      const allSatisfied = allConditions.every(c => 
        c.status === 'SATISFIED' || c.status === 'WAIVED'
      )
      
      if (allSatisfied) {
        // Update loan status to Clear to Close
        await db.loan.update({
          where: { id: loanId },
          data: { status: 'CTC' }
        })
      } else {
        // Update loan status to Conditional Approval if not already
        const loan = await db.loan.findUnique({ where: { id: loanId } })
        if (loan && loan.status !== 'CONDITIONAL_APPROVAL') {
          await db.loan.update({
            where: { id: loanId },
            data: { status: 'CONDITIONAL_APPROVAL' }
          })
        }
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        condition: {
          id: updatedCondition.id,
          title: updatedCondition.title,
          status: updatedCondition.status,
          completedAt: updatedCondition.completedAt?.toISOString()
        },
        message: 'Condition updated successfully'
      }
    })

  } catch (error) {
    console.error('Error updating condition:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    }, { status: 500 })
  }
}

export async function POST(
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

    const { title, description, category, priority = 'medium', dueAt } = body

    if (!title || !category) {
      return NextResponse.json({
        success: false,
        error: 'Title and category are required'
      }, { status: 400 })
    }

    // Verify loan exists
    const loan = await db.loan.findUnique({
      where: { id: loanId }
    })

    if (!loan) {
      return NextResponse.json({
        success: false,
        error: 'Loan not found'
      }, { status: 404 })
    }

    // Create new condition
    const newCondition = await db.condition.create({
      data: {
        loanId,
        title,
        description,
        category,
        priority,
        dueAt: dueAt ? new Date(dueAt) : null,
        status: 'PENDING'
      }
    })

    return NextResponse.json({
      success: true,
      data: {
        condition: {
          id: newCondition.id,
          title: newCondition.title,
          description: newCondition.description,
          category: newCondition.category,
          status: newCondition.status,
          priority: newCondition.priority,
          dueAt: newCondition.dueAt?.toISOString()
        },
        message: 'Condition created successfully'
      }
    })

  } catch (error) {
    console.error('Error creating condition:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    }, { status: 500 })
  }
}