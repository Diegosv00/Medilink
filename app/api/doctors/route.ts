import { NextRequest, NextResponse } from 'next/server'
import { queryDB } from '@/lib/db'
import { handleApiError, paginatedResponse } from '@/app/api/utils/response'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams

    const especialidadId = searchParams.get('especialidadId')
    const departamentoId = searchParams.get('departamentoId')
    const municipioId = searchParams.get('municipioId')
    const page = parseInt(searchParams.get('page') || '1', 10)
    const pageSize = parseInt(searchParams.get('pageSize') || '20', 10)

    const params: Record<string, any> = {}
    let whereClause = `
      WHERE d.EstadoValidacion = 'aprobado'
        AND u.Activo = 1
    `

    if (especialidadId) {
      whereClause += ` AND d.EspecialidadID = @especialidadId`
      params.especialidadId = parseInt(especialidadId, 10)
    }

    if (departamentoId) {
      whereClause += ` AND u.DepartamentoID = @departamentoId`
      params.departamentoId = parseInt(departamentoId, 10)
    }

    if (municipioId) {
      whereClause += ` AND u.MunicipioID = @municipioId`
      params.municipioId = parseInt(municipioId, 10)
    }

    const countResult = await queryDB(
      `
      SELECT COUNT(*) AS total
      FROM Doctores d
      INNER JOIN Usuarios u ON d.UsuarioID = u.UsuarioID
      ${whereClause}
      `,
      params
    )

    const total = Number(countResult?.[0]?.total || 0)

    const offset = (page - 1) * pageSize
    params.offset = offset
    params.pageSize = pageSize

    const doctors = await queryDB(
      `
      SELECT
        d.DoctorID,
        d.UsuarioID,
        u.Nombre,
        u.Apellido,
        u.Email,
        u.FotoPerfil,
        u.DepartamentoID,
        u.MunicipioID,
        dep.Nombre AS DepartamentoNombre,
        mun.Nombre AS MunicipioNombre,
        d.EspecialidadID,
        e.Nombre AS EspecialidadNombre,
        d.Profesion,
        d.NumeroJunta,
        d.Licencia,
        d.BiografiaCorta,
        d.AnosExperiencia,
        d.PrecioConsultaBase AS ConsultaFija,
        d.PrecioConsultaVideo,
        d.PrecioConsultaLlamada,
        d.CalificacionPromedio,
        d.TotalCalificaciones,
        d.TotalConsultas,
        d.EstadoValidacion,
        d.EstaEnLinea,
        d.DisponibleVideo,
        d.DisponibleLlamada
      FROM Doctores d
      INNER JOIN Usuarios u ON d.UsuarioID = u.UsuarioID
      INNER JOIN Especialidades e ON d.EspecialidadID = e.EspecialidadID
      LEFT JOIN Departamentos dep ON u.DepartamentoID = dep.DepartamentoID
      LEFT JOIN Municipios mun ON u.MunicipioID = mun.MunicipioID
      ${whereClause}
      ORDER BY d.DoctorID
      OFFSET @offset ROWS FETCH NEXT @pageSize ROWS ONLY
      `,
      params
    )

    console.log('[API /doctors] total aprobados:', total)
    console.log('[API /doctors] doctors:', doctors)

    return NextResponse.json(
      paginatedResponse(doctors, page, pageSize, total),
      { status: 200 }
    )
  } catch (error) {
    console.error('[API] Doctors list error:', error)
    return NextResponse.json(handleApiError(error), { status: 500 })
  }
}