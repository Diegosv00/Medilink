import { NextRequest, NextResponse } from 'next/server'
import { queryDBSingle, queryDB } from '@/lib/db'
import { successResponse, errorResponse, handleApiError } from '@/app/api/utils/response'

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ doctorId: string }> }
) {
  try {
    const { doctorId: rawDoctorId } = await context.params
    const doctorId = Number(rawDoctorId)

    if (!rawDoctorId || Number.isNaN(doctorId)) {
      return NextResponse.json(
        errorResponse('INVALID_ID', 'Doctor ID must be a valid number'),
        { status: 400 }
      )
    }

    // Datos del doctor
    const doctor = await queryDBSingle(
      `SELECT 
        d.DoctorID,
        d.UsuarioID,
        u.Nombre,
        u.Apellido,
        u.Email,
        u.Telefono,
        u.FotoPerfil,
        e.Nombre AS EspecialidadNombre,
        dep.Nombre AS DepartamentoNombre,
        mun.Nombre AS MunicipioNombre,
        d.Profesion,
        d.NumeroJunta AS NumeroLicencia,
        d.BiografiaCorta AS Bio,
        d.AnosExperiencia AS Experiencia,
        d.PrecioConsultaBase AS ConsultaFija,
        d.PrecioConsultaVideo,
        d.PrecioConsultaLlamada,
        d.CalificacionPromedio,
        d.TotalCalificaciones,
        d.TotalConsultas,
        d.EstadoValidacion,
        d.EstaEnLinea,
        d.DisponibleVideo,
        d.DisponibleLlamada
      FROM Doctores d
      JOIN Usuarios u ON d.UsuarioID = u.UsuarioID
      JOIN Especialidades e ON d.EspecialidadID = e.EspecialidadID
      LEFT JOIN Departamentos dep ON u.DepartamentoID = dep.DepartamentoID
      LEFT JOIN Municipios mun ON u.MunicipioID = mun.MunicipioID
      WHERE d.DoctorID = @doctorId
        AND d.EstadoValidacion IN ('aprobado', 'pendiente')
        AND u.Activo = 1`,
      { doctorId }
    )

    if (!doctor) {
      return NextResponse.json(
        errorResponse('NOT_FOUND', 'Doctor not found'),
        { status: 404 }
      )
    }

    // Reseñas
    const ratings = await queryDB(
      `SELECT 
        c.CalificacionID,
        c.Estrellas AS Calificacion,
        c.Comentario,
        c.FechaCalificacion
      FROM Calificaciones c
      WHERE c.DoctorID = @doctorId AND c.Visible = 1
      ORDER BY c.FechaCalificacion DESC`,
      { doctorId }
    )

    // Horarios del doctor (para generar slots)
    const horarios = await queryDB(
      `SELECT 
        DiaSemana, 
        CONVERT(VARCHAR(5), HoraInicio, 108) as HoraInicio,
        CONVERT(VARCHAR(5), HoraFin, 108) as HoraFin
       FROM HorariosDoctores
       WHERE DoctorID = @doctorId AND Activo = 1
       ORDER BY DiaSemana, HoraInicio`,
      { doctorId }
    )

    const DURACION_MINUTOS = 30
    const DIAS_A_MOSTRAR = 30
    const ahora = new Date()
    const hoyStr = `${ahora.getFullYear()}-${String(ahora.getMonth()+1).padStart(2,'0')}-${String(ahora.getDate()).padStart(2,'0')}`
    const ahoraMinutos = ahora.getHours() * 60 + ahora.getMinutes()

    const slotsDisponibles: { Fecha: string; Hora: string }[] = []

    // Obtener citas ocupadas
    const citasOcupadas = await queryDB(
      `SELECT FORMAT(FechaHora, 'yyyy-MM-dd HH:mm:00') as FechaHoraStr
       FROM Citas 
       WHERE DoctorID = @doctorId 
         AND FechaHora > GETDATE() 
         AND EstadoCitaID IN (SELECT EstadoCitaID FROM EstadosCita WHERE Nombre IN ('programada', 'confirmada'))`,
      { doctorId }
    )
    const ocupadasSet = new Set(citasOcupadas.map((c: any) => c.FechaHoraStr))

    for (let i = 0; i < DIAS_A_MOSTRAR; i++) {
      const fechaActual = new Date(ahora)
      fechaActual.setDate(ahora.getDate() + i)
      const diaSemana = fechaActual.getDay()
      const horariosDia = horarios.filter(h => h.DiaSemana === diaSemana)
      if (horariosDia.length === 0) continue

      const year = fechaActual.getFullYear()
      const month = String(fechaActual.getMonth() + 1).padStart(2, '0')
      const day = String(fechaActual.getDate()).padStart(2, '0')
      const fechaKey = `${year}-${month}-${day}`

      for (const horario of horariosDia) {
        const [hInicio, mInicio] = horario.HoraInicio.split(':').map(Number)
        const [hFin, mFin] = horario.HoraFin.split(':').map(Number)
        let minutosActuales = hInicio * 60 + mInicio
        const minutosFin = hFin * 60 + mFin

        while (minutosActuales + DURACION_MINUTOS <= minutosFin) {
          const hora = Math.floor(minutosActuales / 60)
          const minuto = minutosActuales % 60
          const slotMinutos = hora * 60 + minuto
          const esHoy = fechaKey === hoyStr
          if (esHoy && slotMinutos <= ahoraMinutos) {
            minutosActuales += DURACION_MINUTOS
            continue
          }
          const slotKey = `${fechaKey} ${String(hora).padStart(2,'0')}:${String(minuto).padStart(2,'0')}:00`
          if (!ocupadasSet.has(slotKey)) {
            slotsDisponibles.push({
              Fecha: fechaKey,
              Hora: `${String(hora).padStart(2,'0')}:${String(minuto).padStart(2,'0')}`
            })
          }
          minutosActuales += DURACION_MINUTOS
        }
      }
    }

    return NextResponse.json(
      successResponse({
        doctor,
        ratings,
        availableSlots: slotsDisponibles,
      }),
      { status: 200 }
    )
  } catch (error) {
    console.error('[API] Doctor detail error:', error)
    return NextResponse.json(
      errorResponse('INTERNAL_ERROR', 'Error interno del servidor'),
      { status: 500 }
    )
  }
}