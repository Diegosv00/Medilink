import { NextRequest, NextResponse } from 'next/server'
import { executeDB } from '@/lib/db'
import { successResponse, errorResponse, handleApiError } from '@/app/api/utils/response'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { nombre, email, telefono, asunto, mensaje } = body

    // Validation
    if (!nombre || !email || !asunto || !mensaje) {
      return NextResponse.json(
        errorResponse('INVALID_INPUT', 'Name, email, subject, and message are required'),
        { status: 400 }
      )
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        errorResponse('INVALID_EMAIL', 'Invalid email address'),
        { status: 400 }
      )
    }

    // Insert contact form submission
    const result = await executeDB(
      `INSERT INTO ContactoFormulario (Nombre, Email, Telefono, Asunto, Mensaje, FechaEnvio, Revisado)
       OUTPUT INSERTED.ContactoID
       VALUES (@nombre, @email, @telefono, @asunto, @mensaje, GETDATE(), 0)`,
      {
        nombre,
        email,
        telefono: telefono || '',
        asunto,
        mensaje,
      }
    )

    const contactId = result.recordset[0]?.ContactoID

    return NextResponse.json(
      successResponse(
        { ContactoID: contactId },
        'Your message has been submitted successfully'
      ),
      { status: 201 }
    )
  } catch (error) {
    console.error('[API] Contact form error:', error)
    return NextResponse.json(
      handleApiError(error),
      { status: 500 }
    )
  }
}
