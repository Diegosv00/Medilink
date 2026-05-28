import { NextRequest, NextResponse } from 'next/server';
import { queryDB } from '@/lib/db';
import { requireRole } from '@/app/api/middleware/auth';
import { successResponse, handleApiError } from '@/app/api/utils/response';

export async function GET(request: NextRequest) {
  try {
    const user = await requireRole(request, 'admin');
    if (user instanceof NextResponse) return user;

    const doctores = await queryDB(`
      SELECT 
        d.DoctorID as id,
        CONCAT(u.Nombre, ' ', u.Apellido) as nombre,
        u.Email as email,
        e.Nombre as especialidad,
        d.Profesion as profesion,
        'No especificada' as ubicacion,
        d.NumeroJunta as cedula,
        d.EstadoValidacion as estado,
        d.FechaCreacion as fechaRegistro,
        d.FechaValidacion as fechaValidacion,
        CAST(CASE WHEN d.NumeroJunta IS NOT NULL THEN 1 ELSE 0 END AS BIT) as cedulaDoc,
        CAST(CASE WHEN d.Licencia IS NOT NULL THEN 1 ELSE 0 END AS BIT) as licenciaDoc,
        CAST(1 AS BIT) as tituloDoc
      FROM Doctores d
      INNER JOIN Usuarios u ON d.UsuarioID = u.UsuarioID
      INNER JOIN Especialidades e ON d.EspecialidadID = e.EspecialidadID
      ORDER BY d.FechaCreacion DESC
    `);

    const doctoresFormateados = doctores.map((d: any) => ({
      ...d,
      fechaRegistro: d.fechaRegistro ? new Date(d.fechaRegistro).toISOString().split('T')[0] : '',
      fechaValidacion: d.fechaValidacion ? new Date(d.fechaValidacion).toISOString().split('T')[0] : '',
      documentos: {
        cedula: d.cedulaDoc === 1,
        titulo: d.tituloDoc === 1,
        licencia: d.licenciaDoc === 1,
      }
    }));

    return NextResponse.json(successResponse(doctoresFormateados));
  } catch (error) {
    return NextResponse.json(handleApiError(error), { status: 500 });
  }
}