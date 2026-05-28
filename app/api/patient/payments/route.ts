import { NextRequest, NextResponse } from 'next/server'
import { queryDB } from '@/lib/db'
import { requireAuth } from '@/app/api/middleware/auth'
import { successResponse, errorResponse, handleApiError } from '@/app/api/utils/response'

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

    const payments = await queryDB(
      `SELECT 
        p.PagoID,
        p.CitaID,
        p.Monto,
        p.MetodoPago,
        p.EstadoPago,
        p.FechaPago,
        p.ProvedorPago,
        p.IDTransaccion,
        c.FechaHora,
        d.Nombre AS DoctorNombre,
        d.Apellido AS DoctorApellido,
        esp.Nombre AS Especialidad
       FROM Pagos p
       JOIN Citas c ON p.CitaID = c.CitaID
       JOIN Doctores d ON c.DoctorID = d.DoctorID
       JOIN Especialidades esp ON d.EspecialidadID = esp.EspecialidadID
       WHERE c.PacienteID = (SELECT PacienteID FROM Pacientes WHERE UsuarioID = @usuarioId)
       ORDER BY p.FechaPago DESC`,
      { usuarioId: user.id }
    )

    // Calculate summary
    const summary = await queryDB(
      `SELECT 
        COUNT(*) as TotalTransactions,
        SUM(CASE WHEN p.EstadoPago = 'completado' THEN p.Monto ELSE 0 END) as TotalPaid,
        SUM(CASE WHEN p.EstadoPago = 'pendiente' THEN p.Monto ELSE 0 END) as PendingAmount
       FROM Pagos p
       JOIN Citas c ON p.CitaID = c.CitaID
       WHERE c.PacienteID = (SELECT PacienteID FROM Pacientes WHERE UsuarioID = @usuarioId)`,
      { usuarioId: user.id }
    )

    return NextResponse.json(
      successResponse({
        payments,
        summary: summary[0] || {
          TotalTransactions: 0,
          TotalPaid: 0,
          PendingAmount: 0,
        },
      }),
      { status: 200 }
    )
  } catch (error) {
    console.error('[API] Get payments error:', error)
    return NextResponse.json(
      handleApiError(error),
      { status: 500 }
    )
  }
}
