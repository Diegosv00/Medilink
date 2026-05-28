import { NextRequest, NextResponse } from 'next/server'
import { queryDB } from '@/lib/db'
import { requireRole } from '@/app/api/middleware/auth'
import { successResponse, handleApiError } from '@/app/api/utils/response'

export async function GET(request: NextRequest) {
  try {
    const admin = await requireRole(request, 'admin')
    if (admin instanceof NextResponse) return admin

    const searchParams = request.nextUrl.searchParams
    const tipo = searchParams.get('tipo') // 'paciente', 'doctor', 'admin', 'todos'

    let query = `
      SELECT 
        u.UsuarioID as id,
        u.Nombre as nombre,
        u.Apellido as apellido,
        u.Email as email,
        r.Nombre as tipo,
        CASE 
          WHEN r.Nombre = 'doctor' THEN (
            SELECT e.Nombre 
            FROM Doctores d 
            INNER JOIN Especialidades e ON d.EspecialidadID = e.EspecialidadID 
            WHERE d.UsuarioID = u.UsuarioID
          )
          ELSE NULL
        END as especialidad
      FROM Usuarios u
      INNER JOIN Roles r ON u.RolID = r.RolID
      WHERE 1=1
    `

    const params: Record<string, any> = {}

    if (tipo && tipo !== 'todos') {
      query += ` AND r.Nombre = @tipo`
      params.tipo = tipo
    }

    query += ` ORDER BY u.FechaCreacion DESC`

    const usuarios = await queryDB(query, params)

    return NextResponse.json(successResponse({ data: usuarios }), { status: 200 })
  } catch (error) {
    console.error('[API] Get users error:', error)
    return NextResponse.json(handleApiError(error), { status: 500 })
  }
}