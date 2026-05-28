import { NextRequest, NextResponse } from 'next/server'
import { queryDB } from '@/lib/db'
import { successResponse, handleApiError, paginatedResponse } from '@/app/api/utils/response'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const page = parseInt(searchParams.get('page') || '1', 10)
    const pageSize = parseInt(searchParams.get('pageSize') || '10', 10)
    const categoria = searchParams.get('categoria')

    let query = `
      SELECT 
        b.PostID,
        b.Titulo,
        b.Contenido,
        b.AutorID,
        b.FechaPublicacion,
        b.FechaActualizacion,
        b.Categoría,
        u.NombreUsuario AS AutorNombre
      FROM BlogPosts b
      JOIN Usuarios u ON b.AutorID = u.UsuarioID
      WHERE b.Activo = 1
    `

    const params: Record<string, any> = {}

    if (categoria) {
      query += ` AND b.Categoría = @categoria`
      params.categoria = categoria
    }

    // Get total count
    const countResult = await queryDB(
      `SELECT COUNT(*) as total FROM (${query}) as counted`,
      params
    )
    const total = countResult[0]?.total || 0

    // Add pagination
    const offset = (page - 1) * pageSize
    query += ` ORDER BY b.FechaPublicacion DESC OFFSET @offset ROWS FETCH NEXT @pageSize ROWS ONLY`
    params.offset = offset
    params.pageSize = pageSize

    const posts = await queryDB(query, params)

    return NextResponse.json(
      paginatedResponse(posts, page, pageSize, total),
      { status: 200 }
    )
  } catch (error) {
    console.error('[API] Get blog posts error:', error)
    return NextResponse.json(
      handleApiError(error),
      { status: 500 }
    )
  }
}
