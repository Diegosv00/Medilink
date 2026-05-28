import { NextRequest, NextResponse } from 'next/server'
import { queryDBSingle } from '@/lib/db'

/**
 * GET /api/auth/verify-user?email=usuario@email.com
 * Verifica si un usuario existe en la base de datos por email
 * Devuelve información completa del usuario incluyendo IDs
 */
export async function GET(request: NextRequest) {
  try {
    const email = request.nextUrl.searchParams.get('email')

    if (!email) {
      return NextResponse.json(
        {
          success: false,
          message: 'El parámetro "email" es requerido',
          details: 'Uso: GET /api/auth/verify-user?email=usuario@email.com'
        },
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    console.log('[v0] Verificando usuario con email:', email)

    // Query que hace JOINs con todas las tablas relevantes
    const usuario = await queryDBSingle(
      `
      SELECT 
        u.UsuarioID,
        u.Email,
        u.NombreUsuario,
        u.TipoUsuario,
        u.EstadoUsuario,
        u.FechaRegistro,
        u.Telefono,
        r.RolID,
        r.NombreRol,
        p.PacienteID,
        p.Nombre AS PacienteNombre,
        p.Apellido AS PacienteApellido,
        d.DoctorID,
        d.Nombre AS DoctorNombre,
        d.Apellido AS DoctorApellido,
        d.EstadoValidacion,
        a.AdministradorID,
        a.Nombre AS AdminNombre,
        a.Apellido AS AdminApellido
      FROM Usuarios u
      LEFT JOIN Roles r ON u.RolID = r.RolID
      LEFT JOIN Pacientes p ON u.UsuarioID = p.UsuarioID
      LEFT JOIN Doctores d ON u.UsuarioID = d.UsuarioID
      LEFT JOIN Administradores a ON u.UsuarioID = a.UsuarioID
      WHERE u.Email = @email
      `,
      { email }
    )

    if (!usuario) {
      console.log('[v0] Usuario NO encontrado:', email)
      return NextResponse.json(
        {
          success: false,
          message: `Usuario con email "${email}" no encontrado`,
          details: 'Este usuario no existe en la base de datos',
          exists: false
        },
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      )
    }

    console.log('[v0] Usuario ENCONTRADO:', email)

    // Formatar respuesta
    const userData: any = {
      usuarioId: usuario.UsuarioID,
      email: usuario.Email,
      nombreUsuario: usuario.NombreUsuario,
      tipoUsuario: usuario.TipoUsuario,
      estadoUsuario: usuario.EstadoUsuario,
      fechaRegistro: usuario.FechaRegistro,
      telefono: usuario.Telefono,
      rol: {
        rolId: usuario.RolID,
        nombreRol: usuario.NombreRol,
      }
    }

    // Agregar datos específicos del tipo de usuario
    if (usuario.PacienteID) {
      userData.paciente = {
        pacienteId: usuario.PacienteID,
        nombre: usuario.PacienteNombre,
        apellido: usuario.PacienteApellido,
      }
    }

    if (usuario.DoctorID) {
      userData.doctor = {
        doctorId: usuario.DoctorID,
        nombre: usuario.DoctorNombre,
        apellido: usuario.DoctorApellido,
        estadoValidacion: usuario.EstadoValidacion,
      }
    }

    if (usuario.AdministradorID) {
      userData.admin = {
        administradorId: usuario.AdministradorID,
        nombre: usuario.AdminNombre,
        apellido: usuario.AdminApellido,
      }
    }

    return NextResponse.json(
      {
        success: true,
        message: `Usuario encontrado correctamente`,
        exists: true,
        data: userData
      },
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    console.error('[v0] Error verificando usuario:', error)

    const errorMessage = error instanceof Error ? error.message : 'Error desconocido'

    return NextResponse.json(
      {
        success: false,
        message: `Error verificando usuario: ${errorMessage}`,
        details: error instanceof Error ? error.stack : JSON.stringify(error),
        exists: null
      },
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}
