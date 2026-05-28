import { NextRequest, NextResponse } from 'next/server';
import { queryDB, executeDB } from '@/lib/db';
import { requireRole } from '@/app/api/middleware/auth';
import { successResponse, errorResponse, handleApiError } from '@/app/api/utils/response';

export async function GET(request: NextRequest) {
  try {
    const user = await requireRole(request, 'doctor');
    if (user instanceof NextResponse) return user;
    const doctor = await queryDB(`SELECT DoctorID FROM Doctores WHERE UsuarioID = @uid`, { uid: user.id });
    if (!doctor.length) return NextResponse.json(successResponse([]));
    const doctorId = doctor[0].DoctorID;
    const horarios = await queryDB(`
      SELECT HorarioID, DiaSemana, CONVERT(VARCHAR(5), HoraInicio, 108) as HoraInicio,
             CONVERT(VARCHAR(5), HoraFin, 108) as HoraFin, Activo
      FROM HorariosDoctores
      WHERE DoctorID = @doctorId AND Activo = 1
      ORDER BY DiaSemana, HoraInicio
    `, { doctorId });
    return NextResponse.json(successResponse(horarios));
  } catch (error) {
    return NextResponse.json(handleApiError(error), { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireRole(request, 'doctor');
    if (user instanceof NextResponse) return user;
    const body = await request.json();
    const { diaSemana, horaInicio, horaFin, activo = true } = body;
    if (diaSemana === undefined || !horaInicio || !horaFin) {
      return NextResponse.json(errorResponse('BAD_REQUEST', 'Faltan datos'), { status: 400 });
    }
    const doctor = await queryDB(`SELECT DoctorID FROM Doctores WHERE UsuarioID = @uid`, { uid: user.id });
    if (!doctor.length) return NextResponse.json(errorResponse('NOT_FOUND', 'Doctor no encontrado'), { status: 404 });
    const doctorId = doctor[0].DoctorID;
    await executeDB(`
      INSERT INTO HorariosDoctores (DoctorID, DiaSemana, HoraInicio, HoraFin, Activo)
      VALUES (@doctorId, @diaSemana, @horaInicio, @horaFin, @activo)
    `, { doctorId, diaSemana, horaInicio, horaFin, activo });
    return NextResponse.json(successResponse({ message: 'Horario agregado exitosamente' }));
  } catch (error) {
    console.error('[POST /horarios] Error:', error);
    return NextResponse.json(handleApiError(error), { status: 500 });
  }
}