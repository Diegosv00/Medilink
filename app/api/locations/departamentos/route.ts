import { NextRequest, NextResponse } from 'next/server'
import { queryDB } from '@/lib/db'
import { successResponse, handleApiError } from '@/app/api/utils/response'

export async function GET(request: NextRequest) {
  try {
    const departamentos = await queryDB(
      `SELECT DepartamentoID, Nombre, Codigo
       FROM Departamentos
       WHERE Activo = 1
       ORDER BY Nombre`
    )

    return NextResponse.json(
      successResponse(departamentos),
      { status: 200 }
    )
  } catch (error) {
    console.error('[API] Departamentos error:', error)
    return NextResponse.json(
      handleApiError(error),
      { status: 500 }
    )
  }
}
