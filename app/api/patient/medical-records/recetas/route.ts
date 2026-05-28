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

    const recetas = await queryDB(`
      SELECT 
        r.RecetaID as id,
        rm.MedicamentoNombre as medicamento,
        rm.Dosis as dosis,
        rm.Frecuencia as frecuencia,
        CONCAT(u.Nombre, ' ', u.Apellido) as doctor,
        rm.Duracion as duracion
      FROM Recetas r
      INNER JOIN RecetaMedicamentos rm ON r.RecetaID = rm.RecetaID
      INNER JOIN Doctores d ON r.DoctorID = d.DoctorID
      INNER JOIN Usuarios u ON d.UsuarioID = u.UsuarioID
      WHERE r.PacienteID = @pacienteId AND r.Estado = 'activa'
      ORDER BY r.FechaEmision DESC
    `, { pacienteId });

    return NextResponse.json(successResponse(recetas));
  } catch (error) {
    return NextResponse.json(handleApiError(error), { status: 500 });
  }
}