import { NextRequest, NextResponse } from 'next/server';
import { executeDB } from '@/lib/db';
import { requireRole } from '@/app/api/middleware/auth';
import { successResponse, handleApiError } from '@/app/api/utils/response';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: doctorId } = await params;
    console.log('PUT /validate - ID:', doctorId);

    const user = await requireRole(request, 'admin');
    if (user instanceof NextResponse) return user;

    const { decision, motivoRechazo } = await request.json();

    await executeDB(`
      UPDATE Doctores
      SET EstadoValidacion = @decision,
          FechaValidacion = GETDATE(),
          AdminValidadorID = @adminId,
          MotivoRechazo = @motivoRechazo
      WHERE DoctorID = @doctorId
    `, { decision, adminId: user.id, doctorId, motivoRechazo: motivoRechazo || null });

    return NextResponse.json(successResponse({ message: `Doctor ${decision}` }));
  } catch (error) {
    console.error('Validate error:', error);
    return NextResponse.json(handleApiError(error), { status: 500 });
  }
}