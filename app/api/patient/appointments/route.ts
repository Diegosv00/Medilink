import { NextRequest, NextResponse } from 'next/server'
import { queryDB } from '@/lib/db'
import { requireRole } from '@/app/api/middleware/auth'
import { successResponse, handleApiError } from '@/app/api/utils/response'

export async function GET(request: NextRequest) {
  try {
    const user = await requireRole(request, 'paciente')
    if (user instanceof NextResponse) return user

    const { searchParams } = new URL(request.url)
    const tipo = searchParams.get('tipo') || 'proximas'

    const paciente = await queryDB(
      `SELECT PacienteID FROM Pacientes WHERE UsuarioID = @usuarioID`,
      { usuarioID: user.id }
    )

    if (!paciente.length) {
      return NextResponse.json(successResponse([]))
    }

    const pacienteId = paciente[0].PacienteID

    let query = `
      SELECT 
        c.CitaID AS id,
        CONCAT(u.Nombre, ' ', u.Apellido) AS doctorNombre,
        e.Nombre AS especialidad,
        CONVERT(varchar(10), c.FechaHora, 23) AS fecha,
        CONVERT(varchar(5), c.FechaHora, 108) AS hora,
        ec.Nombre AS estado
      FROM Citas c
      INNER JOIN Doctores d ON c.DoctorID = d.DoctorID
      INNER JOIN Usuarios u ON d.UsuarioID = u.UsuarioID
      INNER JOIN Especialidades e ON d.EspecialidadID = e.EspecialidadID
      INNER JOIN EstadosCita ec ON c.EstadoCitaID = ec.EstadoCitaID
      WHERE c.PacienteID = @pacienteId
    `

    if (tipo === 'proximas') {
      query += ` AND c.FechaHora > GETDATE() AND ec.Nombre IN ('programada', 'confirmada')`
    } else if (tipo === 'pasadas') {
      query += ` AND c.FechaHora <= GETDATE() AND ec.Nombre = 'completada'`
    }

    query += ` ORDER BY c.FechaHora ASC`

    const citas = await queryDB(query, { pacienteId })

    return NextResponse.json(successResponse(citas))
  } catch (error) {
    return NextResponse.json(handleApiError(error), { status: 500 })
  }
}