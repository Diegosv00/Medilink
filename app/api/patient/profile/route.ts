import { NextRequest, NextResponse } from 'next/server'
import { queryDBSingle, executeDB } from '@/lib/db'
import { requireAuth } from '@/app/api/middleware/auth'
import { successResponse, errorResponse, handleApiError } from '@/app/api/utils/response'

// Get patient profile
export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth(request)
    if (user instanceof NextResponse) return user

    if (user.type !== 'paciente') {
      return NextResponse.json(
        errorResponse('FORBIDDEN', 'Only patients can access this resource'),
        { status: 403 }
      )
    }

    const profile = await queryDBSingle(
      `SELECT 
        p.PacienteID,
        p.UsuarioID,
        u.Email,
        u.Telefono,
        p.Nombre,
        p.Apellido,
        p.FechaNacimiento,
        p.Sexo,
        p.TipoSangre,
        p.Alergias,
        p.DepartamentoID,
        p.MunicipioID,
        p.Direccion,
        p.ContactoEmergencia,
        p.TelefonoEmergencia,
        p.ContactoFamiliar,
        dep.Nombre as DepartamentoNombre,
        mun.Nombre as MunicipioNombre
       FROM Pacientes p
       JOIN Usuarios u ON p.UsuarioID = u.UsuarioID
       LEFT JOIN Departamentos dep ON p.DepartamentoID = dep.DepartamentoID
       LEFT JOIN Municipios mun ON p.MunicipioID = mun.MunicipioID
       WHERE p.UsuarioID = @usuarioId`,
      { usuarioId: user.id }
    )

    if (!profile) {
      return NextResponse.json(
        errorResponse('NOT_FOUND', 'Patient profile not found'),
        { status: 404 }
      )
    }

    return NextResponse.json(
      successResponse(profile),
      { status: 200 }
    )
  } catch (error) {
    console.error('[API] Get patient profile error:', error)
    return NextResponse.json(
      handleApiError(error),
      { status: 500 }
    )
  }
}

// Update patient profile
export async function PATCH(request: NextRequest) {
  try {
    const user = await requireAuth(request)
    if (user instanceof NextResponse) return user

    if (user.type !== 'paciente') {
      return NextResponse.json(
        errorResponse('FORBIDDEN', 'Only patients can access this resource'),
        { status: 403 }
      )
    }

    const body = await request.json()
    const {
      nombre,
      apellido,
      fechaNacimiento,
      sexo,
      tipoSangre,
      alergias,
      departamentoId,
      municipioId,
      direccion,
      contactoEmergencia,
      telefonoEmergencia,
      contactoFamiliar,
    } = body

    await executeDB(
      `UPDATE Pacientes SET 
        Nombre = @nombre,
        Apellido = @apellido,
        FechaNacimiento = @fechaNacimiento,
        Sexo = @sexo,
        TipoSangre = @tipoSangre,
        Alergias = @alergias,
        DepartamentoID = @departamentoId,
        MunicipioID = @municipioId,
        Direccion = @direccion,
        ContactoEmergencia = @contactoEmergencia,
        TelefonoEmergencia = @telefonoEmergencia,
        ContactoFamiliar = @contactoFamiliar
       WHERE UsuarioID = @usuarioId`,
      {
        nombre,
        apellido,
        fechaNacimiento: fechaNacimiento ? new Date(fechaNacimiento) : null,
        sexo,
        tipoSangre,
        alergias,
        departamentoId,
        municipioId,
        direccion,
        contactoEmergencia,
        telefonoEmergencia,
        contactoFamiliar,
        usuarioId: user.id,
      }
    )

    return NextResponse.json(
      successResponse(null, 'Patient profile updated successfully'),
      { status: 200 }
    )
  } catch (error) {
    console.error('[API] Update patient profile error:', error)
    return NextResponse.json(
      handleApiError(error),
      { status: 500 }
    )
  }
}
