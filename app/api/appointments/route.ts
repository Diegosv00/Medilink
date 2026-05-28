import { NextRequest, NextResponse } from 'next/server'
import { executeDB, queryDB } from '@/lib/db'
import { requireAuth } from '@/app/api/middleware/auth'
import { successResponse, errorResponse, handleApiError } from '@/app/api/utils/response'

// POST: Crear nueva cita (sin conversión de zona horaria)
export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth(request)
    if (user instanceof NextResponse) return user

    if (user.type !== 'paciente') {
      return NextResponse.json(
        errorResponse('FORBIDDEN', 'Solo los pacientes pueden crear citas'),
        { status: 403 }
      )
    }

    const body = await request.json()
    const { doctorId, fechaHora, motivo } = body

    if (!doctorId || !fechaHora) {
      return NextResponse.json(
        errorResponse('INVALID_INPUT', 'Doctor ID y fecha/hora son requeridos'),
        { status: 400 }
      )
    }

    // Obtener PacienteID
    const paciente = await queryDB(
      `SELECT PacienteID FROM Pacientes WHERE UsuarioID = @usuarioID`,
      { usuarioID: user.id }
    )
    if (!paciente.length) {
      return NextResponse.json(
        errorResponse('NOT_FOUND', 'Perfil de paciente no encontrado'),
        { status: 404 }
      )
    }
    const pacienteId = paciente[0].PacienteID

    // Obtener precio de consulta
    const doctor = await queryDB(
      `SELECT PrecioConsultaBase FROM Doctores WHERE DoctorID = @doctorId`,
      { doctorId }
    )
    if (!doctor.length) {
      return NextResponse.json(
        errorResponse('NOT_FOUND', 'Doctor no encontrado'),
        { status: 404 }
      )
    }
    const costoConsulta = doctor[0].PrecioConsultaBase

    // Obtener EstadoCitaID para 'programada'
    const estadoProgramada = await queryDB(
      `SELECT EstadoCitaID FROM EstadosCita WHERE Nombre = 'programada'`,
      {}
    )
    if (!estadoProgramada.length) {
      return NextResponse.json(
        errorResponse('CONFIG_ERROR', 'Estado "programada" no encontrado'),
        { status: 500 }
      )
    }
    const estadoId = estadoProgramada[0].EstadoCitaID

    // Insertar la cita usando la cadena directamente (sin new Date)
    const result = await executeDB(
      `INSERT INTO Citas 
        (DoctorID, PacienteID, FechaHora, DuracionMinutos, MotivoConsulta, EstadoCitaID, TipoConsulta, FechaCreacion, FechaActualizacion)
       OUTPUT INSERTED.CitaID
       VALUES 
        (@doctorId, @pacienteId, @fechaHora, 30, @motivo, @estadoId, 'presencial', GETDATE(), GETDATE())`,
      {
        doctorId,
        pacienteId,
        fechaHora: fechaHora, // ⬅️ cadena directa "YYYY-MM-DD HH:MM:SS"
        motivo: motivo || '',
        estadoId,
      }
    )

    const appointmentId = result.recordset[0]?.CitaID

    return NextResponse.json(
      successResponse({ CitaID: appointmentId }, 'Cita agendada correctamente'),
      { status: 201 }
    )
  } catch (error) {
    console.error('[API] Create appointment error:', error)
    return NextResponse.json(
      handleApiError(error),
      { status: 500 }
    )
  }
}

// GET: Obtener citas del paciente (con formato local)
export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth(request)
    if (user instanceof NextResponse) return user

    if (user.type !== 'paciente') {
      return NextResponse.json(
        errorResponse('FORBIDDEN', 'Solo pacientes'),
        { status: 403 }
      )
    }

    const paciente = await queryDB(
      `SELECT PacienteID FROM Pacientes WHERE UsuarioID = @usuarioID`,
      { usuarioID: user.id }
    )
    if (!paciente.length) {
      return NextResponse.json(errorResponse('NOT_FOUND', 'Perfil de paciente no encontrado'), { status: 404 })
    }
    const pacienteId = paciente[0].PacienteID

    const query = `
      SELECT 
        c.CitaID,
        FORMAT(c.FechaHora, 'yyyy-MM-dd HH:mm:ss') as FechaHora,  -- ✅ string local
        c.DuracionMinutos,
        c.MotivoConsulta,
        c.TipoConsulta,
        ec.Nombre AS EstadoCita,
        d.PrecioConsultaBase AS CostoConsulta,
        u.Nombre AS DoctorNombre,
        u.Apellido AS DoctorApellido,
        e.Nombre AS Especialidad
      FROM Citas c
      JOIN Doctores d ON c.DoctorID = d.DoctorID
      JOIN Usuarios u ON d.UsuarioID = u.UsuarioID
      JOIN Especialidades e ON d.EspecialidadID = e.EspecialidadID
      JOIN EstadosCita ec ON c.EstadoCitaID = ec.EstadoCitaID
      WHERE c.PacienteID = @pacienteId
      ORDER BY c.FechaHora DESC
    `

    const appointments = await queryDB(query, { pacienteId })

    return NextResponse.json(
      successResponse(appointments),
      { status: 200 }
    )
  } catch (error) {
    console.error('[API] Get appointments error:', error)
    return NextResponse.json(
      handleApiError(error),
      { status: 500 }
    )
  }
}