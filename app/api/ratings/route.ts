import { NextRequest, NextResponse } from 'next/server'
import { executeDB, queryDB, queryDBSingle } from '@/lib/db'
import { requireAuth } from '@/app/api/middleware/auth'
import { successResponse, errorResponse, handleApiError } from '@/app/api/utils/response'

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth(request)
    if (user instanceof NextResponse) return user

    // Only patients can rate
    if (user.type !== 'paciente') {
      return NextResponse.json(
        errorResponse('FORBIDDEN', 'Only patients can rate doctors'),
        { status: 403 }
      )
    }

    const body = await request.json()
    const { citaId, doctorId, rating, comment } = body

    if (!citaId || !doctorId || !rating) {
      return NextResponse.json(
        errorResponse('INVALID_INPUT', 'Cita ID, Doctor ID, and rating are required'),
        { status: 400 }
      )
    }

    if (rating < 1 || rating > 5) {
      return NextResponse.json(
        errorResponse('INVALID_RATING', 'Rating must be between 1 and 5'),
        { status: 400 }
      )
    }

    // Verify appointment belongs to this patient and is completed
    const cita = await queryDBSingle(
      `SELECT CitaID FROM Citas WHERE CitaID = @citaId AND PacienteID = @pacienteId AND EstadoCita = 'completada'`,
      { citaId, pacienteId: user.id }
    )

    if (!cita) {
      return NextResponse.json(
        errorResponse('INVALID_APPOINTMENT', 'Appointment not found or not completed'),
        { status: 404 }
      )
    }

    // Insert rating
    const result = await executeDB(
      `INSERT INTO Calificaciones (CitaID, DoctorID, PacienteID, Calificacion, Comentario, FechaCalificacion)
       OUTPUT INSERTED.CalificacionID
       VALUES (@citaId, @doctorId, @pacienteId, @rating, @comment, GETDATE())`,
      {
        citaId,
        doctorId,
        pacienteId: user.id,
        rating,
        comment: comment || '',
      }
    )

    const ratingId = result.recordset[0]?.CalificacionID

    // Update doctor's average rating
    const stats = await queryDB(
      `SELECT 
        AVG(CAST(Calificacion AS FLOAT)) as PromedioCalificacion,
        COUNT(*) as TotalCalificaciones
       FROM Calificaciones
       WHERE DoctorID = @doctorId`,
      { doctorId }
    )

    if (stats && stats.length > 0) {
      await executeDB(
        `UPDATE Doctores 
         SET CalificacionPromedio = @promedio, TotalCalificaciones = @total
         WHERE DoctorID = @doctorId`,
        {
          promedio: stats[0].PromedioCalificacion,
          total: stats[0].TotalCalificaciones,
          doctorId,
        }
      )
    }

    return NextResponse.json(
      successResponse({ CalificacionID: ratingId }, 'Rating submitted successfully'),
      { status: 201 }
    )
  } catch (error) {
    console.error('[API] Create rating error:', error)
    return NextResponse.json(
      handleApiError(error),
      { status: 500 }
    )
  }
}
