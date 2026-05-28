import { NextRequest, NextResponse } from 'next/server'
import { queryDB } from '@/lib/db'
import { requireAuth } from '@/app/api/middleware/auth'
import { successResponse, handleApiError } from '@/app/api/utils/response'

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth(request)
    if (user instanceof NextResponse) return user

    // Get completed appointments for patient
    const appointments = await queryDB(
      `SELECT 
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
        d.Nombre AS DoctorNombre,
        d.Apellido AS DoctorApellido,
        d.FotoPerfiles AS DoctorFoto,
        e.Nombre AS Especialidad,
        cal.CalificacionID,
        cal.Calificacion,
        cal.Comentario
      FROM Citas c
      JOIN Doctores d ON c.DoctorID = d.DoctorID
      JOIN Especialidades e ON d.EspecialidadID = e.EspecialidadID
      LEFT JOIN Calificaciones cal ON c.CitaID = cal.CitaID
      WHERE c.PacienteID = @pacienteId AND c.EstadoCita = 'completada'
      ORDER BY c.FechaHora DESC`,
      { pacienteId: user.id }
    )

    return NextResponse.json(
      successResponse(appointments),
      { status: 200 }
    )
  } catch (error) {
    console.error('[API] Get completed appointments error:', error)
    return NextResponse.json(
      handleApiError(error),
      { status: 500 }
    )
  }
}
