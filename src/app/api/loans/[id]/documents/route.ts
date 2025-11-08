import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { writeFile } from 'fs/promises'
import { join } from 'path'

interface DocumentUploadResponse {
  success: boolean
  data?: {
    document: {
      id: string
      filename: string
      originalName: string
      fileSize: number
      mimeType: string
      status: string
      uploadedAt: string
      filePath: string
    }
    message: string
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

    // Get loan documents
    const documents = await db.document.findMany({
      where: { loanId },
      orderBy: { createdAt: 'desc' }
    })

    const processedDocuments = documents.map(doc => ({
      id: doc.id,
      filename: doc.filename,
      originalName: doc.originalName,
      fileSize: doc.fileSize,
      mimeType: doc.mimeType,
      status: doc.status,
      uploadedAt: doc.createdAt.toISOString(),
      filePath: doc.filePath,
      qaChecked: doc.qaChecked,
      qaNotes: doc.qaNotes,
      qaCheckedAt: doc.qaCheckedAt?.toISOString()
    }))

    return NextResponse.json({
      success: true,
      data: {
        documents: processedDocuments,
        summary: {
          total: documents.length,
          uploaded: documents.filter(d => d.status === 'UPLOADED').length,
          reviewing: documents.filter(d => d.status === 'REVIEWING').length,
          approved: documents.filter(d => d.status === 'APPROVED').length,
          rejected: documents.filter(d => d.status === 'REJECTED').length
        }
      }
    })

  } catch (error) {
    console.error('Error fetching loan documents:', error)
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
    
    if (!loanId) {
      return NextResponse.json({
        success: false,
        error: 'Loan ID is required'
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

    // Handle form data with file upload
    const formData = await request.formData()
    const file = formData.get('file') as File
    const documentType = formData.get('documentType') as string
    const description = formData.get('description') as string

    if (!file) {
      return NextResponse.json({
        success: false,
        error: 'No file uploaded'
      }, { status: 400 })
    }

    // Validate file type and size
    const allowedTypes = [
      'application/pdf',
      'image/jpeg',
      'image/png',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ]

    const maxSize = 10 * 1024 * 1024 // 10MB

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({
        success: false,
        error: 'Invalid file type. Allowed types: PDF, JPEG, PNG, DOC, DOCX'
      }, { status: 400 })
    }

    if (file.size > maxSize) {
      return NextResponse.json({
        success: false,
        error: 'File too large. Maximum size: 10MB'
      }, { status: 400 })
    }

    // Generate unique filename
    const timestamp = Date.now()
    const randomId = Math.random().toString(36).substring(2, 15)
    const fileExtension = file.name.split('.').pop()
    const filename = `${timestamp}-${randomId}.${fileExtension}`

    // Create upload directory if it doesn't exist
    const uploadDir = join(process.cwd(), 'uploads', 'documents', loanId)
    const filePath = join(uploadDir, filename)

    // Convert file to buffer and save
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    try {
      await writeFile(filePath, buffer)
    } catch (error) {
      console.error('Error saving file:', error)
      return NextResponse.json({
        success: false,
        error: 'Failed to save file'
      }, { status: 500 })
    }

    // Create document record in database
    const document = await db.document.create({
      data: {
        userId: loan.userId,
        loanId,
        filename,
        originalName: file.name,
        fileSize: file.size,
        mimeType: file.type,
        filePath: `/uploads/documents/${loanId}/${filename}`,
        status: 'UPLOADED'
      }
    })

    // Log document upload (would integrate with event logging system)
    console.log(`Document ${document.id} uploaded for loan ${loanId}`)

    // Update loan status if this is the first document
    const existingDocuments = await db.document.findMany({
      where: { loanId }
    })

    if (existingDocuments.length === 1) {
      await db.loan.update({
        where: { id: loanId },
        data: { status: 'DOCS_IN' }
      })
    }

    const response: DocumentUploadResponse = {
      success: true,
      data: {
        document: {
          id: document.id,
          filename: document.filename,
          originalName: document.originalName,
          fileSize: document.fileSize,
          mimeType: document.mimeType,
          status: document.status,
          uploadedAt: document.createdAt.toISOString(),
          filePath: document.filePath
        },
        message: 'Document uploaded successfully'
      }
    }

    return NextResponse.json(response)

  } catch (error) {
    console.error('Error uploading document:', error)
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

    const { documentId, status, qaNotes, qaCheckedBy } = body

    if (!documentId || !status) {
      return NextResponse.json({
        success: false,
        error: 'Document ID and status are required'
      }, { status: 400 })
    }

    // Verify document belongs to loan
    const document = await db.document.findFirst({
      where: { 
        id: documentId,
        loanId 
      }
    })

    if (!document) {
      return NextResponse.json({
        success: false,
        error: 'Document not found for this loan'
      }, { status: 404 })
    }

    // Update document
    const updateData: any = { 
      status,
      qaNotes,
      qaChecked: true,
      qaCheckedAt: new Date()
    }

    if (qaCheckedBy) {
      updateData.qaCheckedBy = qaCheckedBy
    }

    const updatedDocument = await db.document.update({
      where: { id: documentId },
      data: updateData
    })

    // Log document QA (would integrate with event logging system)
    console.log(`Document ${documentId} QA updated to ${status} by ${qaCheckedBy || 'system'}`)

    return NextResponse.json({
      success: true,
      data: {
        document: {
          id: updatedDocument.id,
          filename: updatedDocument.filename,
          status: updatedDocument.status,
          qaChecked: updatedDocument.qaChecked,
          qaNotes: updatedDocument.qaNotes,
          qaCheckedAt: updatedDocument.qaCheckedAt?.toISOString()
        },
        message: 'Document updated successfully'
      }
    })

  } catch (error) {
    console.error('Error updating document:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    }, { status: 500 })
  }
}