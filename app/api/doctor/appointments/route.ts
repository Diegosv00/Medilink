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

    const citas = await queryDB(`
      SELECT 
        c.CitaID as id,
        CONCAT(u.Nombre, ' ', u.Apellido) as pacienteNombre,
        c.FechaHora as fecha,
        FORMAT(c.FechaHora, 'HH:mm') as hora,
        ec.Nombre as estado
      FROM Citas c
      INNER JOIN Pacientes p ON c.PacienteID = p.PacienteID
      INNER JOIN Usuarios u ON p.UsuarioID = u.UsuarioID
      INNER JOIN EstadosCita ec ON c.EstadoCitaID = ec.EstadoCitaID
      WHERE c.DoctorID = @doctorId 
        AND c.FechaHora > GETDATE()
        AND ec.Nombre IN ('programada', 'confirmada')
      ORDER BY c.FechaHora ASC
    `, { doctorId });

    return NextResponse.json(successResponse(citas));
  } catch (error) {
    console.error('[API] Doctor appointments error:', error);
    return NextResponse.json(handleApiError(error), { status: 500 });
  }
}