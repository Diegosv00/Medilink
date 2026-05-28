import { NextRequest, NextResponse } from 'next/server';
import { queryDB } from '@/lib/db';
import { requireRole } from '@/app/api/middleware/auth';
import { successResponse, handleApiError } from '@/app/api/utils/response';

export async function GET(request: NextRequest) {
  try {
    const user = await requireRole(request, 'paciente');
    if (user instanceof NextResponse) return user;

    const paciente = await queryDB(
      `SELECT PacienteID FROM Pacientes WHERE UsuarioID = @usuarioID`,
      { usuarioID: user.id }
    );
    if (!paciente.length) return NextResponse.json(successResponse([]));
    const pacienteId = paciente[0].PacienteID;

    const consultas = await queryDB(`
      SELECT 
        c.CitaID as id,
        CONCAT(u.Nombre, ' ', u.Apellido) as doctor,
        e.Nombre as especialidad,
        FORMAT(c.FechaHora, 'dd/MM/yyyy') as fecha,
        co.Diagnostico as diagnostico,
        co.NotasMedicas as notas,
        co.Tratamiento as tratamiento
      FROM Consultas co
      INNER JOIN Citas c ON co.CitaID = c.CitaID
      INNER JOIN Doctores d ON c.DoctorID = d.DoctorID
      INNER JOIN Usuarios u ON d.UsuarioID = u.UsuarioID
      INNER JOIN Especialidades e ON d.EspecialidadID = e.EspecialidadID
      WHERE c.PacienteID = @pacienteId
      ORDER BY c.FechaHora DESC
    `, { pacienteId });

    return NextResponse.json(successResponse(consultas));
  } catch (error) {
    return NextResponse.json(handleApiError(error), { status: 500 });
  }
}