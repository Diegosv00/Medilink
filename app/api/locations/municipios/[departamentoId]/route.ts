import { NextRequest, NextResponse } from 'next/server'
import { queryDB } from '@/lib/db'
import { successResponse, errorResponse, handleApiError } from '@/app/api/utils/response'

export async function GET(
  request: NextRequest,
  { params }: { params: { departamentoId: string } }
) {
  try {
    const departamentoId = parseInt(params.departamentoId, 10)

    if (isNaN(departamentoId)) {
      return NextResponse.json(
        errorResponse('INVALID_ID', 'Departamento ID must be a valid number'),
        { status: 400 }
      )
    }

    const municipios = await queryDB(
      `SELECT MunicipioID, DepartamentoID, Nombre, Codigo
       FROM Municipios
       WHERE DepartamentoID = @departamentoId AND Activo = 1
       ORDER BY Nombre`,
      { departamentoId }
    )

    return NextResponse.json(
      successResponse(municipios),
      { status: 200 }
    )
  } catch (error) {
    console.error('[API] Municipios error:', error)
    return NextResponse.json(
      handleApiError(error),
      { status: 500 }
    )
  }
}
