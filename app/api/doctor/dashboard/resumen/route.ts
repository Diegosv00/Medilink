import { NextRequest, NextResponse } from 'next/server';
import { queryDB } from '@/lib/db';
import { requireRole } from '@/app/api/middleware/auth';
import { successResponse, handleApiError } from '@/app/api/utils/response';

export async function GET(request: NextRequest) {
  try {
    const user = await requireRole(request, 'doctor');
    if (user instanceof NextResponse) return user;

    // Obtener datos del doctor
    const doctor = await queryDB(
      `SELECT DoctorID, PrecioConsultaBase, EstadoValidacion 
       FROM Doctores WHERE UsuarioID = @usuarioID`,
      { usuarioID: user.id }
    );
    if (!doctor.length) {
      return NextResponse.json(successResponse({
        citasHoy: 0,
        pacientesAtendidos: 0,
        ingresosMes: 0,
        calificacionPromedio: 0,
        estadoValidacion: 'pendiente',
        especialidad: ''
      }));
    }

    const doctorId = doctor[0].DoctorID;
    const precioConsulta = doctor[0].PrecioConsultaBase || 0;
    const estadoValidacion = doctor[0].EstadoValidacion;

    // Especialidad
    const esp = await queryDB(
      `SELECT e.Nombre FROM Doctores d 
       INNER JOIN Especialidades e ON d.EspecialidadID = e.EspecialidadID
       WHERE d.DoctorID = @doctorId`,
      { doctorId }
    );
    const especialidad = esp[0]?.Nombre || '';

    // Citas de hoy (programadas o confirmadas)
    const citasHoyResult = await queryDB(`
      SELECT COUNT(*) as Count FROM Citas 
      WHERE DoctorID = @doctorId 
        AND CAST(FechaHora AS DATE) = CAST(GETDATE() AS DATE)
        AND EstadoCitaID IN (SELECT EstadoCitaID FROM EstadosCita WHERE Nombre IN ('programada', 'confirmada'))
    `, { doctorId });
    const citasHoy = citasHoyResult[0]?.Count || 0;

    // Pacientes atendidos (total de citas completadas alguna vez)
    const pacientesResult = await queryDB(`
      SELECT COUNT(DISTINCT PacienteID) as Count FROM Citas 
      WHERE DoctorID = @doctorId 
        AND EstadoCitaID = (SELECT EstadoCitaID FROM EstadosCita WHERE Nombre = 'completada')
    `, { doctorId });
    const pacientesAtendidos = pacientesResult[0]?.Count || 0;

    // Ingresos del mes: sumar PrecioConsultaBase por cada cita completada en el mes actual
    const ingresosResult = await queryDB(`
      SELECT COUNT(*) as TotalCompletadas
      FROM Citas 
      WHERE DoctorID = @doctorId 
        AND EstadoCitaID = (SELECT EstadoCitaID FROM EstadosCita WHERE Nombre = 'completada')
        AND MONTH(FechaHora) = MONTH(GETDATE())
        AND YEAR(FechaHora) = YEAR(GETDATE())
    `, { doctorId });
    const totalCompletadas = ingresosResult[0]?.TotalCompletadas || 0;
    const ingresosMes = totalCompletadas * precioConsulta;

    // Calificación promedio
    const calificacion = await queryDB(`
      SELECT AVG(Estrellas) as Promedio FROM Calificaciones 
      WHERE DoctorID = @doctorId AND Visible = 1
    `, { doctorId });
    const calificacionPromedio = calificacion[0]?.Promedio || 0;

    return NextResponse.json(successResponse({
      citasHoy,
      pacientesAtendidos,
      ingresosMes,
      calificacionPromedio,
      estadoValidacion,
      especialidad
    }));
  } catch (error) {
    console.error('[API] Doctor dashboard resumen error:', error);
    return NextResponse.json(handleApiError(error), { status: 500 });
  }
}