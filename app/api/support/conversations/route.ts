import { NextRequest, NextResponse } from 'next/server'
import { executeDB, queryDB, queryDBSingle } from '@/lib/db'
import { requireAuth } from '@/app/api/middleware/auth'
import { successResponse, errorResponse, handleApiError } from '@/app/api/utils/response'

// Start a new support conversation
export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth(request)
    if (user instanceof NextResponse) return user

    const body = await request.json()
    const { tema } = body

    if (!tema) {
      return NextResponse.json(
        errorResponse('INVALID_INPUT', 'Conversation topic is required'),
        { status: 400 }
      )
    }

    // Get admin with least active conversations (load balancing)
    const adminResult = await queryDBSingle(
      `SELECT TOP 1 a.AdminID, a.UsuarioID
       FROM Administradores a
       LEFT JOIN Conversaciones c ON a.AdminID = c.AdminAsignadoID AND c.EstadoConversacion = 'activa'
       GROUP BY a.AdminID, a.UsuarioID
       ORDER BY COUNT(c.ConversacionID) ASC`
    )

    const adminId = adminResult?.AdminID || null

    // Create conversation
    const result = await executeDB(
      `INSERT INTO Conversaciones (Participante1ID, Participante2ID, AdminAsignadoID, TemaConversacion, FechaInicio, EstadoConversacion)
       OUTPUT INSERTED.ConversacionID
       VALUES (@usuarioId, @otherUsuarioId, @adminId, @tema, GETDATE(), 'activa')`,
      {
        usuarioId: user.id,
        otherUsuarioId: adminId ? 0 : user.id, // Placeholder if no admin
        adminId,
        tema,
      }
    )

    const conversationId = result.recordset[0]?.ConversacionID

    return NextResponse.json(
      successResponse(
        { ConversacionID: conversationId },
        'Support conversation started'
      ),
      { status: 201 }
    )
  } catch (error) {
    console.error('[API] Create conversation error:', error)
    return NextResponse.json(
      handleApiError(error),
      { status: 500 }
    )
  }
}

// Get user's conversations
export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth(request)
    if (user instanceof NextResponse) return user

    const conversations = await queryDB(
      `SELECT 
        c.ConversacionID,
        c.Participante1ID,
        c.Participante2ID,
        c.AdminAsignadoID,
        c.TemaConversacion,
        c.FechaInicio,
        c.FechaFin,
        c.EstadoConversacion,
        (SELECT COUNT(*) FROM Mensajes WHERE ConversacionID = c.ConversacionID AND Leido = 0 AND Remitente != @usuarioId) AS UnreadCount
       FROM Conversaciones c
       WHERE (c.Participante1ID = @usuarioId OR c.Participante2ID = @usuarioId OR c.AdminAsignadoID IN 
         (SELECT AdminID FROM Administradores WHERE UsuarioID = @usuarioId))
         AND c.EstadoConversacion = 'activa'
       ORDER BY c.FechaInicio DESC`,
      { usuarioId: user.id }
    )

    return NextResponse.json(
      successResponse(conversations),
      { status: 200 }
    )
  } catch (error) {
    console.error('[API] Get conversations error:', error)
    return NextResponse.json(
      handleApiError(error),
      { status: 500 }
    )
  }
}
