import { NextRequest, NextResponse } from 'next/server';
import { executeDB, queryDB } from '@/lib/db';
import { requireAuth } from '@/app/api/middleware/auth';
import { successResponse, errorResponse, handleApiError } from '@/app/api/utils/response';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await requireAuth(request);
    if (user instanceof NextResponse) return user;

    if (user.type !== 'paciente') {
      return NextResponse.json(errorResponse('FORBIDDEN', 'Solo pacientes'), { status: 403 });
    }

    const citaId = parseInt(id);
    if (isNaN(citaId)) {
      return NextResponse.json(errorResponse('INVALID_ID', 'ID inválido'), { status: 400 });
    }

    // Obtener PacienteID
    const paciente = await queryDB(
      `SELECT PacienteID FROM Pacientes WHERE UsuarioID = @usuarioID`,
      { usuarioID: user.id }
    );
    if (!paciente.length) {
      return NextResponse.json(errorResponse('NOT_FOUND', 'Perfil de paciente no encontrado'), { status: 404 });
    }
    const pacienteId = paciente[0].PacienteID;

    // Verificar que la cita existe y pertenece al paciente
    const cita = await queryDB(
      `SELECT c.CitaID, c.EstadoCitaID, ec.Nombre as EstadoNombre
       FROM Citas c
       JOIN EstadosCita ec ON c.EstadoCitaID = ec.EstadoCitaID
       WHERE c.CitaID = @citaId AND c.PacienteID = @pacienteId`,
      { citaId, pacienteId }
    );
    if (!cita.length) {
      return NextResponse.json(errorResponse('NOT_FOUND', 'Cita no encontrada o no te pertenece'), { status: 404 });
    }

    const estadoActual = cita[0].EstadoNombre;
    if (estadoActual !== 'programada' && estadoActual !== 'confirmada') {
      return NextResponse.json(errorResponse('INVALID_STATE', 'Esta cita ya no se puede cancelar'), { status: 400 });
    }

    // Estado cancelada
    const estadoCancelado = await queryDB(
      `SELECT EstadoCitaID FROM EstadosCita WHERE Nombre = 'cancelada'`
    );
    if (!estadoCancelado.length) {
      return NextResponse.json(errorResponse('CONFIG_ERROR', 'Estado cancelada no encontrado'), { status: 500 });
    }
    const canceladoId = estadoCancelado[0].EstadoCitaID;

    await executeDB(
      `UPDATE Citas
       SET EstadoCitaID = @canceladoId,
           FechaCancelacion = GETDATE(),
           MotivoCancelacion = 'Cancelada por el paciente',
           CanceladoPor = 'paciente',
           FechaActualizacion = GETDATE()
       WHERE CitaID = @citaId`,
      { canceladoId, citaId }
    );

    return NextResponse.json(successResponse({ message: 'Cita cancelada exitosamente' }));
  } catch (error) {
    console.error('[API] Cancel appointment error:', error);
    return NextResponse.json(handleApiError(error), { status: 500 });
  }
}