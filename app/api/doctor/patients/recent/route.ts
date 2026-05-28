import { NextRequest, NextResponse } from 'next/server';
import { queryDB } from '@/lib/db';
import { requireRole } from '@/app/api/middleware/auth';
import { successResponse, handleApiError } from '@/app/api/utils/response';

export async function GET(request: NextRequest) {
  try {
    const user = await requireRole(request, 'doctor');
    if (user instanceof NextResponse) return user;

    const doctor = await queryDB(
      `SELECT DoctorID FROM Doctores WHERE UsuarioID = @usuarioID`,
      { usuarioID: user.id }
    );
    if (!doctor.length) return NextResponse.json(successResponse([]));
    const doctorId = doctor[0].DoctorID;

    const pacientes = await queryDB(`
      SELECT TOP 5
        CONCAT(u.Nombre, ' ', u.Apellido) as nombre,
        c.FechaHora as fechaConsulta
      FROM Citas c
      INNER JOIN Pacientes p ON c.PacienteID = p.PacienteID
      INNER JOIN Usuarios u ON p.UsuarioID = u.UsuarioID
      WHERE c.DoctorID = @doctorId 
        AND c.EstadoCitaID = (SELECT EstadoCitaID FROM EstadosCita WHERE Nombre = 'completada')
      ORDER BY c.FechaHora DESC
    `, { doctorId });

    return NextResponse.json(successResponse(pacientes));
  } catch (error) {
    console.error('[API] Doctor patients recent error:', error);
    return NextResponse.json(handleApiError(error), { status: 500 });
  }
}