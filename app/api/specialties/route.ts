import { NextResponse } from 'next/server';
import { queryDB } from '@/lib/db';
import { successResponse } from '@/app/api/utils/response';

export async function GET() {
  const especialidades = await queryDB('SELECT EspecialidadID, Nombre FROM Especialidades WHERE Activo = 1 ORDER BY Nombre');
  return NextResponse.json(successResponse(especialidades));
}