import { NextRequest, NextResponse } from 'next/server'
import { hashSync } from 'bcryptjs'
import { queryDBSingle, executeDB } from '@/lib/db'
import { createToken } from '@/app/api/middleware/auth'

function calcularEdad(fecha: string) {
  const hoy = new Date()
  const nacimiento = new Date(fecha)
  let edad = hoy.getFullYear() - nacimiento.getFullYear()
  const mes = hoy.getMonth() - nacimiento.getMonth()
  if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) edad--
  return edad
}

function toInt(value: any): number | null {
  const num = Number(value)
  return Number.isInteger(num) && num > 0 ? num : null
}

export async function POST(request: NextRequest) {
  console.log('[API] POST /api/auth/register iniciado')

  try {
    const body = await request.json()

    const email: string         = body.email?.trim()
    const userType: string      = body.userType?.trim()?.toLowerCase()
    const nombre: string        = body.nombre?.trim()
    const apellido: string      = body.apellido?.trim() || ''
    const telefono: string      = body.telefono?.trim()
    const fechaNacimiento: string = body.fechaNacimiento
    const genero: string        = body.genero?.trim()
    const departamento          = toInt(body.departamento)
    const municipio             = toInt(body.municipio)

    const password: string      = body.password || body.contraseña || body['contrase\u00f1a'] || ''
    const confirmPassword: string = body.confirmPassword || body.confirmContraseña || body['confirmContrase\u00f1a'] || ''

    const junta        = toInt(body.junta)
    const especialidad = toInt(body.especialidad)
    const profesion: string   = body.profesion?.trim()
    const numeroJunta: string = body.numeroJunta?.trim()

    console.log('[API] Email:', email, '| Nombre:', nombre, '| Tipo:', userType)
    console.log('[API] Contraseña recibida:', password ? '****' : 'VACÍA — revisa encoding')
    console.log('[API] DepartamentoID:', departamento, '| MunicipioID:', municipio)

    // ── Validación de campos base ──────────────────────────────────────────────
    const missing: string[] = []
    if (!email)           missing.push('email')
    if (!password)        missing.push('password')
    if (!confirmPassword) missing.push('confirmPassword')
    if (!userType)        missing.push('userType')
    if (!nombre)          missing.push('nombre')
    if (!apellido)        missing.push('apellido')
    if (!telefono)        missing.push('telefono')
    if (!fechaNacimiento) missing.push('fechaNacimiento')
    if (!genero)          missing.push('genero')
    if (!departamento)    missing.push('departamento')
    if (!municipio)       missing.push('municipio')

    if (missing.length > 0) {
      return NextResponse.json(
        { success: false, message: 'Campos requeridos faltantes: ' + missing.join(', ') },
        { status: 400 }
      )
    }

    if (password !== confirmPassword) {
      return NextResponse.json(
        { success: false, message: 'Las contraseñas no coinciden' },
        { status: 400 }
      )
    }

    if (!['paciente', 'doctor'].includes(userType)) {
      return NextResponse.json(
        { success: false, message: 'Tipo de usuario inválido. Debe ser paciente o doctor' },
        { status: 400 }
      )
    }

    if (calcularEdad(fechaNacimiento) < 18) {
      return NextResponse.json(
        { success: false, message: 'Debes ser mayor de 18 años para registrarte' },
        { status: 400 }
      )
    }

    if (userType === 'doctor') {
      const doctorMissing: string[] = []
      if (!junta)       doctorMissing.push('junta')
      if (!especialidad) doctorMissing.push('especialidad')
      if (!profesion)   doctorMissing.push('profesion')
      if (!numeroJunta) doctorMissing.push('numeroJunta')

      if (doctorMissing.length > 0) {
        return NextResponse.json(
          { success: false, message: 'Campos requeridos para doctor: ' + doctorMissing.join(', ') },
          { status: 400 }
        )
      }
    }

    try {
      // ── Verificar email duplicado ──────────────────────────────────────────
      const existingUser = await queryDBSingle(
        `SELECT UsuarioID FROM Usuarios WHERE Email = @email`,
        { email }
      )

      if (existingUser) {
        return NextResponse.json(
          { success: false, message: 'El email ya está registrado' },
          { status: 409 }
        )
      }

      const passwordHash = hashSync(password, 10)
      const roleId = userType === 'doctor' ? 2 : 1

      // ── Insertar en Usuarios (con DepartamentoID y MunicipioID) ───────────
      const insertResult = await executeDB(
        `INSERT INTO Usuarios (
          RolID, Nombre, Apellido, Email, PasswordHash,
          Telefono, FechaNacimiento, Genero,
          DepartamentoID, MunicipioID,
          Activo, EmailVerificado, FechaCreacion, FechaActualizacion
        ) VALUES (
          @roleId, @nombre, @apellido, @email, @passwordHash,
          @telefono, @fechaNacimiento, @genero,
          @departamento, @municipio,
          1, 0, GETDATE(), GETDATE()
        );
        SELECT SCOPE_IDENTITY() AS UsuarioID`,
        {
          roleId,
          nombre,
          apellido:        apellido || null,
          email,
          passwordHash,
          telefono:        telefono || null,
          fechaNacimiento: fechaNacimiento || null,
          genero:          genero || null,
          departamento,
          municipio,
        }
      )

      const usuarioID = insertResult.recordset[0].UsuarioID
      console.log('[API] Usuario insertado. ID:', usuarioID)

      let pacienteId: number | null = null
      let doctorId: number | null = null

      // ── Paciente ───────────────────────────────────────────────────────────
      if (userType === 'paciente') {
        const pacienteResult = await executeDB(
          `INSERT INTO Pacientes (UsuarioID, Strikes, EstadoCuenta, FechaCreacion, FechaActualizacion)
           VALUES (@usuarioId, 0, 'activo', GETDATE(), GETDATE());
           SELECT SCOPE_IDENTITY() AS PacienteID`,
          { usuarioId: usuarioID }
        )
        pacienteId = pacienteResult.recordset[0].PacienteID

        // Crear expediente médico vacío al registrarse
        const numExpediente = `EXP-${usuarioID}-${Date.now()}`
        await executeDB(
          `INSERT INTO ExpedientesMedicos (PacienteID, NumeroExpediente, FechaCreacion, FechaActualizacion)
           VALUES (@pacienteId, @numExpediente, GETDATE(), GETDATE())`,
          { pacienteId, numExpediente }
        )

        console.log('[API] Paciente creado. ID:', pacienteId)
      }

      // ── Doctor ─────────────────────────────────────────────────────────────
      if (userType === 'doctor') {
        const doctorResult = await executeDB(
          `INSERT INTO Doctores (
            UsuarioID, JuntaID, EspecialidadID, Profesion, NumeroJunta,
            PrecioConsultaBase, EstadoValidacion, EstaEnLinea,
            DisponibleVideo, DisponibleLlamada,
            FechaCreacion, FechaActualizacion
          ) VALUES (
            @usuarioId, @juntaId, @especialidadId, @profesion, @numeroJunta,
            0, 'pendiente', 0,
            1, 1,
            GETDATE(), GETDATE()
          );
          SELECT SCOPE_IDENTITY() AS DoctorID`,
          {
            usuarioId:     usuarioID,
            juntaId:       junta,       // ya es número gracias a toInt()
            especialidadId: especialidad, // ya es número gracias a toInt()
            profesion,
            numeroJunta,
          }
        )

        doctorId = doctorResult.recordset[0].DoctorID

        // Crear registro en ValidacionesDoctores
        await executeDB(
          `INSERT INTO ValidacionesDoctores (DoctorID, Estado, FechaSolicitud)
           VALUES (@doctorId, 'pendiente', GETDATE())`,
          { doctorId }
        )

        console.log('[API] Doctor creado. ID:', doctorId)
      }

      const token = createToken(usuarioID, email, userType, nombre)

      console.log('[API] Registro completado para:', email)

      return NextResponse.json(
        {
          success: true,
          message: `Usuario ${userType} registrado correctamente`,
          data: {
            token,
            user: { id: usuarioID, email, type: userType, name: nombre },
            pacienteId,
            doctorId,
          },
        },
        { status: 201 }
      )
    } catch (dbError: any) {
      console.error('[API] Error de BD:', dbError.message || dbError)

      const isConnectionError =
        dbError.message?.includes('Failed to connect') ||
        dbError.message?.includes('ECONNREFUSED') ||
        dbError.message?.includes('timeout') ||
        dbError.message?.includes('Connection') ||
        dbError.code === 'ESOCKET' ||
        dbError.code === 'ETIMEOUT'

      if (isConnectionError) {
        return NextResponse.json(
          {
            success: false,
            message: 'No se pudo conectar a la base de datos.',
            details: dbError.message,
          },
          { status: 503 }
        )
      }

      return NextResponse.json(
        {
          success: false,
          message: 'Error al registrar usuario',
          details: dbError.message || 'Error desconocido',
        },
        { status: 500 }
      )
    }
  } catch (error: any) {
    console.error('[API] Error general:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Error al procesar la solicitud',
        details: error.message || 'Error desconocido',
      },
      { status: 500 }
    )
  }
}