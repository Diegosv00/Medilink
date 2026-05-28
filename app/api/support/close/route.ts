import { NextRequest, NextResponse } from 'next/server'
import { executeDB } from '@/lib/db'
import { requireAuth } from '@/app/api/middleware/auth'
import { successResponse, errorResponse, handleApiError } from '@/app/api/utils/response'

export async function PATCH(request: NextRequest) {
  try {
    const user = await requireAuth(request)
    if (user instanceof NextResponse) return user

    const body = await request.json()
    const { conversacionId } = body

    if (!conversacionId) {
      return NextResponse.json(
        errorResponse('INVALID_INPUT', 'Conversation ID is required'),
        { status: 400 }
      )
    }

    // Close conversation
    await executeDB(
      `UPDATE Conversaciones 
       SET EstadoConversacion = 'cerrada', FechaFin = GETDATE()
       WHERE ConversacionID = @conversacionId`,
      { conversacionId }
    )

    return NextResponse.json(
      successResponse(null, 'Conversation closed successfully'),
      { status: 200 }
    )
  } catch (error) {
    console.error('[API] Close conversation error:', error)
    return NextResponse.json(
      handleApiError(error),
      { status: 500 }
    )
  }
}
