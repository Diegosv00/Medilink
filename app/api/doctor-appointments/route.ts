import { NextRequest, NextResponse } from 'next/server'
import { queryDB } from '@/lib/db'
import { requireAuth } from '@/app/api/middleware/auth'
import { successResponse, errorResponse, handleApiError } from '@/app/api/utils/response'

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth(request)
    if (user instanceof NextResponse) return user

    // Only doctors can view their appointments
    if (user.type !== 'doctor') {
      return NextResponse.json(
        errorResponse('FORBIDDEN', 'Only doctors can access this resource'),
        { status: 403 }
      )
    }

    const searchParams = request.nextUrl.searchParams
    const status = searchParams.get('status')

    let query = `
      SELECT 
        c.CitaID,
        c.DoctorID,
        c.PacienteID,
        c.FechaHora,
        c.Duracion,
        c.Motivo,
        c.EstadoCita,
        c.CostoConsulta,
        c.EstadoPago,
        c.Observaciones,
        c.FechaCreacion,
        p.Nombre AS PacienteNombre,
        p.Apellido AS PacienteApellido,
        p.FotoPerfiles AS PacienteFoto,
        u.Telefono,
        u.Email
      FROM Citas c
      JOIN Pacientes p ON c.PacienteID = p.PacienteID
      JOIN Usuarios u ON p.UsuarioID = u.UsuarioID
      WHERE c.DoctorID = (SELECT DoctorID FROM Doctores WHERE UsuarioID = @usuarioId)
    `

    const params: Record<string, any> = { usuarioId: user.id }

    if (status) {
      query += ` AND c.EstadoCita = @status`
      params.status = status
    } else {
      // By default show upcoming appointments
      query += ` AND c.EstadoCita NOT IN ('completada', 'cancelada')`
    }

    query += ` ORDER BY c.FechaHora ASC`

    const appointments = await queryDB(query, params)

    return NextResponse.json(
      successResponse(appointments),
      { status: 200 }
    )
  } catch (error) {
    console.error('[API] Get doctor appointments error:', error)
    return NextResponse.json(
      handleApiError(error),
      { status: 500 }
    )
  }
}
