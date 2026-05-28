import { NextRequest, NextResponse } from 'next/server'
import { queryDB } from '@/lib/db'
import { requireAuth } from '@/app/api/middleware/auth'
import { successResponse, handleApiError } from '@/app/api/utils/response'

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth(request)
    if (user instanceof NextResponse) return user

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
        d.Nombre AS DoctorNombre,
        d.Apellido AS DoctorApellido,
        d.FotoPerfiles AS DoctorFoto,
        e.Nombre AS Especialidad,
        dep.Nombre AS Departamento,
        mun.Nombre AS Municipio
      FROM Citas c
      JOIN Doctores d ON c.DoctorID = d.DoctorID
      JOIN Especialidades e ON d.EspecialidadID = e.EspecialidadID
      LEFT JOIN Departamentos dep ON d.DepartamentoID = dep.DepartamentoID
      LEFT JOIN Municipios mun ON d.MunicipioID = mun.MunicipioID
      WHERE c.PacienteID = @pacienteId
    `

    const params: Record<string, any> = { pacienteId: user.id }

    if (status) {
      query += ` AND c.EstadoCita = @status`
      params.status = status
    } else {
      // By default, show upcoming appointments (not completed/cancelled)
      query += ` AND c.EstadoCita NOT IN ('completada', 'cancelada')`
    }

    query += ` ORDER BY c.FechaHora DESC`

    const appointments = await queryDB(query, params)

    return NextResponse.json(
      successResponse(appointments),
      { status: 200 }
    )
  } catch (error) {
    console.error('[API] Get patient appointments error:', error)
    return NextResponse.json(
      handleApiError(error),
      { status: 500 }
    )
  }
}
