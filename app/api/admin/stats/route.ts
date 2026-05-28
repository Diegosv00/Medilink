import { NextRequest, NextResponse } from 'next/server'
import { queryDB } from '@/lib/db'
import { requireRole } from '@/app/api/middleware/auth'
import { successResponse, handleApiError } from '@/app/api/utils/response'

export async function GET(request: NextRequest) {
  try {
    const user = await requireRole(request, 'admin')
    if (user instanceof NextResponse) return user

    // 1. Estadísticas de usuarios (por rol) - usando RolID y Roles
    const userStats = await queryDB(
      `SELECT 
        r.Nombre as TipoUsuario,
        COUNT(u.UsuarioID) as Count
       FROM Usuarios u
       INNER JOIN Roles r ON u.RolID = r.RolID
       WHERE u.Activo = 1
       GROUP BY r.Nombre`
    )

    // 2. Estadísticas de citas por estado
    const appointmentStats = await queryDB(
      `SELECT 
        ec.Nombre as Estado,
        COUNT(c.CitaID) as Count
       FROM Citas c
       INNER JOIN EstadosCita ec ON c.EstadoCitaID = ec.EstadoCitaID
       GROUP BY ec.Nombre`
    )

    // 3. Ingresos totales desde Pagos
    const revenueStats = await queryDB(
      `SELECT 
        ISNULL(SUM(p.Monto), 0) as TotalRevenue,
        COUNT(p.PagoID) as TotalAppointments,
        ISNULL(AVG(p.Monto), 0) as AverageConsultationFee
       FROM Pagos p
       WHERE p.Estado = 'completado'`
    )

    // 4. Citas por especialidad
    const specialtyStats = await queryDB(
      `SELECT 
        e.Nombre as Especialidad,
        COUNT(c.CitaID) as AppointmentCount
       FROM Citas c
       INNER JOIN Doctores d ON c.DoctorID = d.DoctorID
       INNER JOIN Especialidades e ON d.EspecialidadID = e.EspecialidadID
       GROUP BY e.Nombre
       ORDER BY AppointmentCount DESC`
    )

    // 5. Doctores pendientes de validación
    const pendingDoctors = await queryDB(
      `SELECT COUNT(*) as Count FROM Doctores WHERE EstadoValidacion = 'pendiente'`
    )

    // 6. Top 10 doctores mejor calificados
    const topDoctors = await queryDB(
      `SELECT TOP 10
        d.DoctorID,
        u.Nombre,
        u.Apellido,
        e.Nombre as Especialidad,
        d.CalificacionPromedio,
        d.TotalCalificaciones
       FROM Doctores d
       INNER JOIN Usuarios u ON d.UsuarioID = u.UsuarioID
       INNER JOIN Especialidades e ON d.EspecialidadID = e.EspecialidadID
       WHERE d.EstadoValidacion = 'aprobado'
       ORDER BY d.CalificacionPromedio DESC`
    )

    // 7. Totales para las tarjetas del dashboard
    const totalUsersResult = await queryDB(`SELECT COUNT(*) as Count FROM Usuarios WHERE Activo = 1`)
    const totalUsers = totalUsersResult[0]?.Count || 0

    const approvedDoctorsResult = await queryDB(`SELECT COUNT(*) as Count FROM Doctores WHERE EstadoValidacion = 'aprobado'`)
    const approvedDoctors = approvedDoctorsResult[0]?.Count || 0

    const activeReportsResult = await queryDB(`SELECT COUNT(*) as Count FROM Reportes WHERE Estado IN ('nuevo', 'en_revision')`)
    const activeReports = activeReportsResult[0]?.Count || 0

    const monthlyRevenueResult = await queryDB(
      `SELECT ISNULL(SUM(Monto), 0) as Total FROM Pagos 
       WHERE Estado = 'completado' 
       AND MONTH(FechaPago) = MONTH(GETDATE()) 
       AND YEAR(FechaPago) = YEAR(GETDATE())`
    )
    const monthlyRevenue = monthlyRevenueResult[0]?.Total || 0

    return NextResponse.json(
      successResponse({
        userStats,
        appointmentStats,
        revenue: revenueStats[0] || { TotalRevenue: 0, TotalAppointments: 0, AverageConsultationFee: 0 },
        specialtyStats,
        pendingDoctorCount: pendingDoctors[0]?.Count || 0,
        topDoctors,
        totalUsers,
        approvedDoctors,
        activeReports,
        monthlyRevenue,
      }),
      { status: 200 }
    )
  } catch (error) {
    console.error('[API] Admin stats error:', error)
    return NextResponse.json(
      handleApiError(error),
      { status: 500 }
    )
  }
}