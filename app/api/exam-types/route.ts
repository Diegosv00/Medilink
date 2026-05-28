import { NextRequest, NextResponse } from 'next/server'
import { queryDB } from '@/lib/db'
import { successResponse, handleApiError } from '@/app/api/utils/response'

export async function GET(request: NextRequest) {
  try {
    const examTypes = await queryDB(
      `SELECT TipoExamenID, Nombre, Descripcion, CostoPromedio
       FROM TiposExamen
       WHERE Activo = 1
       ORDER BY Nombre`
    )

    return NextResponse.json(
      successResponse(examTypes),
      { status: 200 }
    )
  } catch (error) {
    console.error('[API] Exam types error:', error)
    return NextResponse.json(
      handleApiError(error),
      { status: 500 }
    )
  }
}
