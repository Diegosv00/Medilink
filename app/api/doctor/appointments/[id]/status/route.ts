import { NextRequest, NextResponse } from 'next/server';
import { executeDB, queryDB } from '@/lib/db';
import { requireRole } from '@/app/api/middleware/auth';
import { successResponse, errorResponse, handleApiError } from '@/app/api/utils/response';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    console.log('[Status] ID recibido:', id);
    const citaId = parseInt(id);
    if (isNaN(citaId)) {
      console.error('[Status] ID no es número:', id);
      return NextResponse.json(errorResponse('INVALID_ID', 'ID inválido'), { status: 400 });
    }

    const user = await requireRole(request, 'doctor');
    if (user instanceof NextResponse) return user;

    const body = await request.json();
    const { status } = body; // 'completada' o 'no_asistio'
    console.log('[Status] Nuevo estado:', status);

    if (!status || (status !== 'completada' && status !== 'no_asistio')) {
      return NextResponse.json(errorResponse('INVALID_STATUS', 'Estado inválido'), { status: 400 });
    }

    // Verificar que la cita existe y pertenece al doctor
    const doctor = await queryDB(
      `SELECT DoctorID FROM Doctores WHERE UsuarioID = @uid`,
      { uid: user.id }
    );
    if (!doctor.length) {
      return NextResponse.json(errorResponse('NOT_FOUND', 'Doctor no encontrado'), { status: 404 });
    }
    const doctorId = doctor[0].DoctorID;

    const cita = await queryDB(
      `SELECT c.CitaID, c.EstadoCitaID, ec.Nombre as EstadoActual
       FROM Citas c
       JOIN EstadosCita ec ON c.EstadoCitaID = ec.EstadoCitaID
       WHERE c.CitaID = @citaId AND c.DoctorID = @doctorId`,
      { citaId, doctorId }
    );
    if (!cita.length) {
      return NextResponse.json(errorResponse('NOT_FOUND', 'Cita no encontrada'), { status: 404 });
    }

    const estadoActual = cita[0].EstadoActual;
    if (estadoActual !== 'programada' && estadoActual !== 'confirmada') {
      return NextResponse.json(errorResponse('INVALID_STATE', 'Esta cita ya no se puede modificar'), { status: 400 });
    }

    // Determinar nuevo estado en la BD
    let nuevoEstadoNombre: string;
    if (status === 'completada') {
      nuevoEstadoNombre = 'completada';
    } else {
      nuevoEstadoNombre = 'cancelada'; // No asistió se maneja como cancelada
    }

    const nuevoEstado = await queryDB(
      `SELECT EstadoCitaID FROM EstadosCita WHERE Nombre = @nombre`,
      { nombre: nuevoEstadoNombre }
    );
    if (!nuevoEstado.length) {
      return NextResponse.json(errorResponse('CONFIG_ERROR', 'Estado no encontrado'), { status: 500 });
    }
    const nuevoEstadoId = nuevoEstado[0].EstadoCitaID;

    // Actualizar la cita
    await executeDB(
      `UPDATE Citas
       SET EstadoCitaID = @nuevoEstadoId,
           FechaCancelacion = CASE WHEN @nuevoEstadoId = (SELECT EstadoCitaID FROM EstadosCita WHERE Nombre = 'cancelada') THEN GETDATE() ELSE NULL END,
           MotivoCancelacion = CASE WHEN @nuevoEstadoId = (SELECT EstadoCitaID FROM EstadosCita WHERE Nombre = 'cancelada') THEN 'No asistió' ELSE NULL END,
           CanceladoPor = CASE WHEN @nuevoEstadoId = (SELECT EstadoCitaID FROM EstadosCita WHERE Nombre = 'cancelada') THEN 'doctor' ELSE NULL END,
           FechaActualizacion = GETDATE()
       WHERE CitaID = @citaId`,
      { nuevoEstadoId, citaId }
    );

    console.log('[Status] Cita actualizada correctamente');
    return NextResponse.json(successResponse({ message: `Cita marcada como ${status === 'completada' ? 'completada' : 'no asistió'}` }));
  } catch (error) {
    console.error('[Status] Error:', error);
    return NextResponse.json(handleApiError(error), { status: 500 });
  }
}