import { NextRequest, NextResponse } from 'next/server'
import { compareSync } from 'bcryptjs'
import { queryDBSingle, executeDB } from '@/lib/db'
import { createToken } from '@/app/api/middleware/auth'

export async function POST(request: NextRequest) {
  console.log('[API] POST /api/auth/login iniciado')

  try {
    const body = await request.json()
    const email = body.email
    // Acepta "password" (inglés) o "contraseña" (español)
    const password = body.password || body.contraseña

    console.log('[API] Email recibido:', email)
    console.log('[API] Contraseña recibida:', password ? '****' : 'no')

    if (!email || !password) {
      console.warn('[API] Campos requeridos faltantes: email o password')
      return NextResponse.json(
        { success: false, message: 'Email y contraseña son requeridos' },
        { status: 400 }
      )
    }

    const user = await queryDBSingle(
      `SELECT 
        UsuarioID, Email, PasswordHash, Nombre, Apellido,
        RolID, Activo, FechaCreacion
      FROM Usuarios
      WHERE Email = @email`,
      { email }
    )

    console.log('[API] Usuario encontrado:', user ? 'sí' : 'no')

    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Usuario no encontrado o contraseña incorrecta' },
        { status: 401 }
      )
    }

    if (!user.Activo) {
      return NextResponse.json(
        { success: false, message: 'La cuenta está inactiva' },
        { status: 401 }
      )
    }

    const isPasswordValid = compareSync(password, user.PasswordHash)

    if (!isPasswordValid) {
      return NextResponse.json(
        { success: false, message: 'Usuario no encontrado o contraseña incorrecta' },
        { status: 401 }
      )
    }

    // Obtener rol
    let rolNombre = 'paciente'
    if (user.RolID) {
      const rol = await queryDBSingle(
        `SELECT Nombre FROM Roles WHERE RolID = @rolID`,
        { rolID: user.RolID }
      )
      if (rol) rolNombre = rol.Nombre || 'paciente'
    }

    // FIX: createToken recibe 4 parámetros separados, no un objeto
    const userName = `${user.Nombre} ${user.Apellido || ''}`.trim()
    const token = createToken(user.UsuarioID, user.Email, rolNombre, userName)

    // Actualizar último login (non-blocking)
    try {
      await executeDB(
        `UPDATE Usuarios SET FechaUltimoLogin = GETDATE() WHERE UsuarioID = @usuarioID`,
        { usuarioID: user.UsuarioID }
      )
    } catch (updateError) {
      console.warn('[API] No se pudo actualizar último login:', updateError)
    }

    console.log('[API] Login completado para:', email)

    return NextResponse.json(
      {
        success: true,
        message: 'Login exitoso',
        data: {
          token,
          user: {
            id: user.UsuarioID,
            email: user.Email,
            type: rolNombre,
            name: userName,
          },
        },
      },
      { status: 200 }
    )
  } catch (error: any) {
    console.error('[API] Error en login:', error.message || error)

    const isConnectionError =
      error.message?.includes('Failed to connect') ||
      error.message?.includes('ECONNREFUSED') ||
      error.message?.includes('timeout') ||
      error.message?.includes('Connection') ||
      error.code === 'ESOCKET' ||
      error.code === 'ETIMEOUT'

    if (isConnectionError) {
      return NextResponse.json(
        {
          success: false,
          message: 'No se pudo conectar a la base de datos. Verifica que SQL Server esté corriendo y que .env.local tenga DB_HOST, DB_USER, DB_PASSWORD y DB_DOMAIN correctos.',
          details: error.message,
        },
        { status: 503 }
      )
    }

    return NextResponse.json(
      { success: false, message: 'Error al iniciar sesión', details: error.message || 'Error desconocido' },
      { status: 500 }
    )
  }
}