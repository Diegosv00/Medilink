import { NextRequest, NextResponse } from 'next/server';
import { queryDB, executeDB } from '@/lib/db';
import { requireRole } from '@/app/api/middleware/auth';
import { successResponse, errorResponse, handleApiError } from '@/app/api/utils/response';

export async function GET(request: NextRequest) {
  try {
    const user = await requireRole(request, 'doctor');
    if (user instanceof NextResponse) return user;

    const doctor = await queryDB(`
      SELECT 
        d.DoctorID,
        d.Profesion,
        d.NumeroJunta,
        d.Licencia,
        d.BiografiaCorta,
        d.AnosExperiencia,
        d.UniversidadEgreso,
        d.PrecioConsultaBase,
        d.ColorPerfil,
        d.EspecialidadID,
        e.Nombre as EspecialidadNombre,
        d.JuntaID,
        jv.Nombre as JuntaNombre,
        d.EstadoValidacion,
        u.Nombre,
        u.Apellido,
        u.Telefono,
        u.FechaNacimiento,
        u.Genero,
        u.DepartamentoID,
        u.MunicipioID,
        u.DireccionDetallada,
        u.FotoPerfil
      FROM Doctores d
      INNER JOIN Usuarios u ON d.UsuarioID = u.UsuarioID
      LEFT JOIN Especialidades e ON d.EspecialidadID = e.EspecialidadID
      LEFT JOIN JuntasVigilancia jv ON d.JuntaID = jv.JuntaID
      WHERE d.UsuarioID = @usuarioID
    `, { usuarioID: user.id });

    if (!doctor.length) {
      return NextResponse.json(errorResponse('NOT_FOUND', 'Doctor no encontrado'), { status: 404 });
    }

    return NextResponse.json(successResponse(doctor[0]));
  } catch (error) {
    console.error('[API] Get doctor profile error:', error);
    return NextResponse.json(handleApiError(error), { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await requireRole(request, 'doctor');
    if (user instanceof NextResponse) return user;

    const body = await request.json();
    const {
      biografiaCorta,
      anosExperiencia,
      universidadEgreso,
      precioConsultaBase,
      colorPerfil,
      fotoPerfil,
    } = body;

    await executeDB(`
      UPDATE Usuarios SET
        FotoPerfil = @fotoPerfil,
        FechaActualizacion = GETDATE()
      WHERE UsuarioID = @usuarioID
    `, { fotoPerfil, usuarioID: user.id });

    await executeDB(`
      UPDATE Doctores SET
        BiografiaCorta = @biografiaCorta,
        AnosExperiencia = @anosExperiencia,
        UniversidadEgreso = @universidadEgreso,
        PrecioConsultaBase = @precioConsultaBase,
        ColorPerfil = @colorPerfil,
        FechaActualizacion = GETDATE()
      WHERE UsuarioID = @usuarioID
    `, {
      biografiaCorta,
      anosExperiencia,
      universidadEgreso,
      precioConsultaBase,
      colorPerfil,
      usuarioID: user.id
    });

    return NextResponse.json(successResponse({ message: 'Perfil actualizado correctamente' }));
  } catch (error) {
    console.error('[API] Update doctor profile error:', error);
    return NextResponse.json(handleApiError(error), { status: 500 });
  }
}