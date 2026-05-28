import { NextRequest, NextResponse } from 'next/server';
import { executeDB } from '@/lib/db';
import { requireRole } from '@/app/api/middleware/auth';
import { successResponse, handleApiError } from '@/app/api/utils/response';

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireRole(request, 'doctor');
    if (user instanceof NextResponse) return user;

    // Next.js 16: params es una Promise, hay que hacer await
    const { id } = await params;
    const horarioId = parseInt(id);

    if (isNaN(horarioId)) {
      return NextResponse.json({ success: false, message: 'ID inválido' }, { status: 400 });
    }

    const result = await executeDB(
      `UPDATE HorariosDoctores SET Activo = 0 WHERE HorarioID = @id`,
      { id: horarioId }
    );

    if (result.rowsAffected[0] === 0) {
      return NextResponse.json({ success: false, message: 'Horario no encontrado' }, { status: 404 });
    }

    return NextResponse.json(successResponse({ message: 'Horario eliminado' }));
  } catch (error) {
    console.error('DELETE /horarios/[id] error:', error);
    return NextResponse.json(handleApiError(error), { status: 500 });
  }
}