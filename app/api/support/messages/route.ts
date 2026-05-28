import { NextRequest, NextResponse } from 'next/server'
import { executeDB, queryDB } from '@/lib/db'
import { requireAuth } from '@/app/api/middleware/auth'
import { successResponse, errorResponse, handleApiError } from '@/app/api/utils/response'

// Send a message
export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth(request)
    if (user instanceof NextResponse) return user

    const body = await request.json()
    const { conversacionId, contenido } = body

    if (!conversacionId || !contenido) {
      return NextResponse.json(
        errorResponse('INVALID_INPUT', 'Conversation ID and message content are required'),
        { status: 400 }
      )
    }

    // Insert message
    const result = await executeDB(
      `INSERT INTO Mensajes (ConversacionID, Remitente, Destinatario, Contenido, FechaEnvio, Leido)
       OUTPUT INSERTED.MensajeID
       VALUES (@conversacionId, @remitente, @destinatario, @contenido, GETDATE(), 0)`,
      {
        conversacionId,
        remitente: user.id,
        destinatario: 0, // Will be determined by conversation
        contenido,
      }
    )

    const messageId = result.recordset[0]?.MensajeID

    return NextResponse.json(
      successResponse(
        { MensajeID: messageId },
        'Message sent successfully'
      ),
      { status: 201 }
    )
  } catch (error) {
    console.error('[API] Send message error:', error)
    return NextResponse.json(
      handleApiError(error),
      { status: 500 }
    )
  }
}

// Get conversation messages
export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth(request)
    if (user instanceof NextResponse) return user

    const searchParams = request.nextUrl.searchParams
    const conversacionId = searchParams.get('conversacionId')

    if (!conversacionId) {
      return NextResponse.json(
        errorResponse('INVALID_INPUT', 'Conversation ID is required'),
        { status: 400 }
      )
    }

    const messages = await queryDB(
      `SELECT 
        m.MensajeID,
        m.ConversacionID,
        m.Remitente,
        m.Destinatario,
        m.Contenido,
        m.FechaEnvio,
        m.Leido,
        u.NombreUsuario
       FROM Mensajes m
       JOIN Usuarios u ON m.Remitente = u.UsuarioID
       WHERE m.ConversacionID = @conversacionId
       ORDER BY m.FechaEnvio ASC`,
      { conversacionId: parseInt(conversacionId, 10) }
    )

    // Mark messages as read
    await executeDB(
      `UPDATE Mensajes 
       SET Leido = 1, FechaLeido = GETDATE()
       WHERE ConversacionID = @conversacionId AND Destinatario = @usuarioId AND Leido = 0`,
      {
        conversacionId: parseInt(conversacionId, 10),
        usuarioId: user.id,
      }
    )

    return NextResponse.json(
      successResponse(messages),
      { status: 200 }
    )
  } catch (error) {
    console.error('[API] Get messages error:', error)
    return NextResponse.json(
      handleApiError(error),
      { status: 500 }
    )
  }
}
