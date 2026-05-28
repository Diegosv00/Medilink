import { NextRequest, NextResponse } from 'next/server';
import { queryDB } from '@/lib/db';
import { requireRole } from '@/app/api/middleware/auth';
import { successResponse, handleApiError } from '@/app/api/utils/response';

export async function GET(request: NextRequest) {
  try {
    const user = await requireRole(request, 'paciente');
    if (user instanceof NextResponse) return user;

    // Obtener el PacienteID a partir del UsuarioID
    const paciente = await queryDB(
      `SELECT PacienteID FROM Pacientes WHERE UsuarioID = @usuarioID`,
      { usuarioID: user.id }
    );
    if (!paciente.length) {
      return NextResponse.json(successResponse({
        citasProximas: 0,
        recetasActivas: 0,
        consultasRealizadas: 0,
        examenesRealizados: 0,
      }));
    }
    const pacienteId = paciente[0].PacienteID;

    // Citas próximas
    const citasProximasResult = await queryDB(
      `SELECT COUNT(*) as Count FROM Citas 
       WHERE PacienteID = @pacienteId 
       AND EstadoCitaID IN (SELECT EstadoCitaID FROM EstadosCita WHERE Nombre IN ('programada', 'confirmada'))
       AND FechaHora > GETDATE()`,
      { pacienteId }
    );
    const citasProximas = citasProximasResult[0]?.Count || 0;

    // Recetas activas
    const recetasActivasResult = await queryDB(
      `SELECT COUNT(*) as Count FROM Recetas 
       WHERE PacienteID = @pacienteId AND Estado = 'activa'`,
      { pacienteId }
    );
    const recetasActivas = recetasActivasResult[0]?.Count || 0;

    // Consultas realizadas (citas completadas con consulta asociada)
    const consultasResult = await queryDB(
      `SELECT COUNT(*) as Count FROM Consultas c
       INNER JOIN Citas cit ON c.CitaID = cit.CitaID
       WHERE cit.PacienteID = @pacienteId`,
      { pacienteId }
    );
    const consultasRealizadas = consultasResult[0]?.Count || 0;

    // Exámenes realizados (completados)
    const examenesResult = await queryDB(
      `SELECT COUNT(*) as Count FROM Examenes 
       WHERE PacienteID = @pacienteId AND Estado = 'completado'`,
      { pacienteId }
    );
    const examenesRealizados = examenesResult[0]?.Count || 0;

    return NextResponse.json(successResponse({
      citasProximas,
      recetasActivas,
      consultasRealizadas,
      examenesRealizados,
    }));
  } catch (error) {
    return NextResponse.json(handleApiError(error), { status: 500 });
  }
}