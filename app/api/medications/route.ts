import { NextRequest, NextResponse } from 'next/server'
import { queryDB } from '@/lib/db'
import { successResponse, handleApiError } from '@/app/api/utils/response'

export async function GET(request: NextRequest) {
  try {
    const medications = await queryDB(
      `SELECT MedicamentoID, Nombre, PrincipioActivo, Dosis, Presentacion
       FROM Medicamentos
       WHERE Activo = 1
       ORDER BY Nombre`
    )

    return NextResponse.json(
      successResponse(medications),
      { status: 200 }
    )
  } catch (error) {
    console.error('[API] Medications error:', error)
    return NextResponse.json(
      handleApiError(error),
      { status: 500 }
    )
  }
}
