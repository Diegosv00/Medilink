import { NextRequest, NextResponse } from 'next/server'
import { queryDB, executeDB } from '@/lib/db'
import { requireRole } from '@/app/api/middleware/auth'
import { successResponse, errorResponse, handleApiError } from '@/app/api/utils/response'

// Get reports for moderation
export async function GET(request: NextRequest) {
  try {
    const user = await requireRole(request, 'admin')
    if (user instanceof NextResponse) return user

    const searchParams = request.nextUrl.searchParams
    const status = searchParams.get('status')

    let query = `
      SELECT 
        r.ReporteID,
        r.ReportadoPorID,
        r.ReportadoID,
        r.TipoReporte,
        r.Descripcion,
        r.Estado,
        r.FechaReporte,
        r.AdminAsignadoID,
        r.Resolucion,
        u1.NombreUsuario as ReportedoNombre,
        u2.NombreUsuario as ReporterNombre
      FROM Reportes r
      LEFT JOIN Usuarios u1 ON r.ReportadoID = u1.UsuarioID
      LEFT JOIN Usuarios u2 ON r.ReportadoPorID = u2.UsuarioID
    `

    const params: Record<string, any> = {}

    if (status) {
      query += ` WHERE r.Estado = @status`
      params.status = status
    } else {
      query += ` WHERE r.Estado = 'pendiente'`
    }

    query += ` ORDER BY r.FechaReporte DESC`

    const reports = await queryDB(query, params)

    return NextResponse.json(
      successResponse(reports),
      { status: 200 }
    )
  } catch (error) {
    console.error('[API] Get reports error:', error)
    return NextResponse.json(
      handleApiError(error),
      { status: 500 }
    )
  }
}

// Resolve a report
export async function PATCH(request: NextRequest) {
  try {
    const user = await requireRole(request, 'admin')
    if (user instanceof NextResponse) return user

    const body = await request.json()
    const { reporteId, nuevoEstado, resolucion } = body

    if (!reporteId || !['revisado', 'resuelto', 'descartado'].includes(nuevoEstado)) {
      return NextResponse.json(
        errorResponse('INVALID_INPUT', 'Report ID and valid status are required'),
        { status: 400 }
      )
    }

    await executeDB(
      `UPDATE Reportes 
       SET Estado = @status, AdminAsignadoID = @adminId, Resolucion = @resolucion
       WHERE ReporteID = @reporteId`,
      {
        status: nuevoEstado,
        adminId: user.id,
        resolucion: resolucion || '',
        reporteId,
      }
    )

    return NextResponse.json(
      successResponse(
        { ReporteID: reporteId, NuevoEstado: nuevoEstado },
        'Report resolved successfully'
      ),
      { status: 200 }
    )
  } catch (error) {
    console.error('[API] Update report error:', error)
    return NextResponse.json(
      handleApiError(error),
      { status: 500 }
    )
  }
}
