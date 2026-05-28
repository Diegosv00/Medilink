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

    const examenes = await queryDB(`
      SELECT 
        e.ExamenID as id,
        COALESCE(te.Nombre, e.NombreExamen) as tipo,
        FORMAT(e.FechaSolicitud, 'dd/MM/yyyy') as fecha,
        e.Estado as estado,
        e.Resultado as resultado
      FROM Examenes e
      LEFT JOIN TiposExamen te ON e.TipoExamenID = te.TipoExamenID
      WHERE e.PacienteID = @pacienteId
      ORDER BY e.FechaSolicitud DESC
    `, { pacienteId });

    return NextResponse.json(successResponse(examenes));
  } catch (error) {
    return NextResponse.json(handleApiError(error), { status: 500 });
  }
}