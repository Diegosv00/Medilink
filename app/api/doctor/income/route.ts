import { NextRequest, NextResponse } from 'next/server';
import { queryDB } from '@/lib/db';
import { requireAuth } from '@/app/api/middleware/auth';
import { successResponse, errorResponse, handleApiError } from '@/app/api/utils/response';

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    if (user instanceof NextResponse) return user;

    if (user.type !== 'doctor') {
      return NextResponse.json(errorResponse('FORBIDDEN', 'Solo doctores'), { status: 403 });
    }

    const searchParams = request.nextUrl.searchParams;
    const periodo = searchParams.get('periodo') || 'mes'; // hoy | semana | mes | anio
    const anio = parseInt(searchParams.get('anio') || String(new Date().getFullYear()));
    const mes = parseInt(searchParams.get('mes') || String(new Date().getMonth() + 1));

    const doctorRes = await queryDB(
      `SELECT DoctorID, PrecioConsultaBase FROM Doctores WHERE UsuarioID = @uid`,
      { uid: user.id }
    );
    if (!doctorRes.length) {
      return NextResponse.json(errorResponse('NOT_FOUND', 'Doctor no encontrado'), { status: 404 });
    }
    const doctorId = doctorRes[0].DoctorID;
    const precioBase = doctorRes[0].PrecioConsultaBase;

    // Rango de fechas según período
    let fechaInicio: string;
    let fechaFin: string;
    const hoy = new Date();

    if (periodo === 'hoy') {
      fechaInicio = hoy.toISOString().split('T')[0];
      fechaFin = fechaInicio;
    } else if (periodo === 'semana') {
      const lunes = new Date(hoy);
      lunes.setDate(hoy.getDate() - ((hoy.getDay() + 6) % 7));
      fechaInicio = lunes.toISOString().split('T')[0];
      fechaFin = hoy.toISOString().split('T')[0];
    } else if (periodo === 'anio') {
      fechaInicio = `${anio}-01-01`;
      fechaFin = `${anio}-12-31`;
    } else {
      // mes (default)
      const ultimo = new Date(anio, mes, 0).getDate();
      fechaInicio = `${anio}-${String(mes).padStart(2, '0')}-01`;
      fechaFin = `${anio}-${String(mes).padStart(2, '0')}-${ultimo}`;
    }

    // Citas completadas (ingresos ya generados)
    // Usamos el precioBase del doctor (PrecioConsultaBase)
    const citasCompletadas = await queryDB(
      `SELECT
         c.CitaID,
         c.FechaHora,
         @precioBase AS Monto,
         CONCAT(u.Nombre, ' ', u.Apellido) AS PacienteNombre,
         ec.Nombre AS EstadoCita
       FROM Citas c
       JOIN Pacientes p ON c.PacienteID = p.PacienteID
       JOIN Usuarios u ON p.UsuarioID = u.UsuarioID
       JOIN EstadosCita ec ON c.EstadoCitaID = ec.EstadoCitaID
       WHERE c.DoctorID = @doctorId
         AND ec.Nombre IN ('completada')
         AND CAST(c.FechaHora AS DATE) BETWEEN @fechaInicio AND @fechaFin
       ORDER BY c.FechaHora DESC`,
      { doctorId, fechaInicio, fechaFin, precioBase }
    );

    // Citas reservadas (pendientes por cobrar)
    const citasPendientes = await queryDB(
      `SELECT
         c.CitaID,
         c.FechaHora,
         @precioBase AS Monto,
         CONCAT(u.Nombre, ' ', u.Apellido) AS PacienteNombre,
         ec.Nombre AS EstadoCita
       FROM Citas c
       JOIN Pacientes p ON c.PacienteID = p.PacienteID
       JOIN Usuarios u ON p.UsuarioID = u.UsuarioID
       JOIN EstadosCita ec ON c.EstadoCitaID = ec.EstadoCitaID
       WHERE c.DoctorID = @doctorId
         AND ec.Nombre IN ('programada', 'confirmada')
         AND CAST(c.FechaHora AS DATE) BETWEEN @fechaInicio AND @fechaFin
       ORDER BY c.FechaHora ASC`,
      { doctorId, fechaInicio, fechaFin, precioBase }
    );

    const ingresoTotal = citasCompletadas.length * precioBase;
    const pendienteTotal = citasPendientes.length * precioBase;

    // Ingresos por mes (últimos 6 meses) para gráfico
    const porMes = await queryDB(
      `SELECT
         YEAR(c.FechaHora) AS Anio,
         MONTH(c.FechaHora) AS Mes,
         COUNT(*) * @precioBase AS Ingreso,
         COUNT(*) AS Citas
       FROM Citas c
       JOIN EstadosCita ec ON c.EstadoCitaID = ec.EstadoCitaID
       WHERE c.DoctorID = @doctorId
         AND ec.Nombre IN ('completada')
         AND c.FechaHora > DATEADD(month, -6, GETDATE())
       GROUP BY YEAR(c.FechaHora), MONTH(c.FechaHora)
       ORDER BY Anio DESC, Mes DESC`,
      { doctorId, precioBase }
    );

    return NextResponse.json(successResponse({
      periodo,
      fechaInicio,
      fechaFin,
      citasCompletadas,
      citasPendientes,
      resumen: {
        ingresoTotal,
        pendienteTotal,
        totalCompletadas: citasCompletadas.length,
        totalPendientes: citasPendientes.length,
        promedioPorCita: citasCompletadas.length > 0 ? precioBase : 0,
      },
      porMes,
    }), { status: 200 });
  } catch (error) {
    console.error('[API] Income error:', error);
    return NextResponse.json(handleApiError(error), { status: 500 });
  }
}