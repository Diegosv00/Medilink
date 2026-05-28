'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Navbar } from '@/components/Navbar'
import { Star, MessageSquare, ThumbsUp, ThumbsDown, CheckCircle } from 'lucide-react'
import Link from 'next/link'

export default function CalificarPage() {
  const params = useParams()
  const router = useRouter()
  const citaId = params.citaId as string

  const [calificacion, setCalificacion] = useState(0)
  const [hoverCalificacion, setHoverCalificacion] = useState(0)
  const [comentario, setComentario] = useState('')
  const [aspectos, setAspectos] = useState({
    atencion: false,
    puntualidad: false,
    claridad: false,
    resultado: false
  })
  const [loading, setLoading] = useState(false)
  const [enviado, setEnviado] = useState(false)

  const cita = {
    id: citaId,
    doctorNombre: 'Dr. Carlos Mendoza',
    especialidad: 'Cardiología',
    fecha: '15 de mayo, 2024',
    hora: '14:00',
    precio: 50,
    imagen: '👨‍⚕️'
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (calificacion === 0) {
      alert('Por favor selecciona una calificación')
      return
    }

    setLoading(true)

    setTimeout(() => {
      setEnviado(true)
      setTimeout(() => {
        router.push('/paciente/dashboard')
      }, 3000)
    }, 1500)
  }

  if (enviado) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">¡Gracias por tu Calificación!</h2>
            <p className="text-gray-600 mb-6">
              Tu opinión ayuda a otros pacientes a encontrar doctores de calidad
            </p>
            <div className="flex justify-center gap-1 mb-6">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-6 h-6 ${
                    i < calificacion ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                  }`}
                />
              ))}
            </div>
            <p className="text-sm text-gray-600">Redirigiendo a tu dashboard...</p>
          </div>
        </main>
      </>
    )
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gray-50 py-12 px-4">
        <div className="max-w-3xl mx-auto">
          <Link href="/paciente/dashboard" className="text-blue-600 hover:text-blue-700 mb-8 font-medium">
            ← Volver
          </Link>

          <div className="bg-white rounded-2xl shadow-lg p-8 md:p-12">
            {/* Header */}
            <div className="text-center mb-12">
              <div className="text-6xl mb-4">{cita.imagen}</div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Califica tu Consulta</h1>
              <p className="text-gray-600">Tu opinión es importante para mejorar nuestro servicio</p>
            </div>

            {/* Doctor Info */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-10">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-bold text-gray-900 mb-1">{cita.doctorNombre}</h3>
                  <p className="text-sm text-gray-600 mb-3">{cita.especialidad}</p>
                  <p className="text-xs text-gray-600">Consulta: {cita.fecha} a las {cita.hora}</p>
                </div>
                <div className="flex items-start justify-end">
                  <p className="text-right">
                    <span className="text-sm text-gray-600">Precio pagado:</span>
                    <p className="text-2xl font-bold text-gray-900">${cita.precio}</p>
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Calificación Principal */}
              <div>
                <label className="block text-lg font-bold text-gray-900 mb-4">
                  ¿Cómo fue tu experiencia?
                </label>
                <div className="flex justify-center gap-3">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setCalificacion(star)}
                      onMouseEnter={() => setHoverCalificacion(star)}
                      onMouseLeave={() => setHoverCalificacion(0)}
                      className="transition transform hover:scale-110"
                    >
                      <Star
                        className={`w-12 h-12 ${
                          star <= (hoverCalificacion || calificacion)
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-gray-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <p className="text-center mt-3 text-sm text-gray-600">
                  {calificacion > 0 && (
                    <>
                      {calificacion === 1 && 'Muy insatisfecho'}
                      {calificacion === 2 && 'Insatisfecho'}
                      {calificacion === 3 && 'Neutral'}
                      {calificacion === 4 && 'Satisfecho'}
                      {calificacion === 5 && 'Muy satisfecho'}
                    </>
                  )}
                </p>
              </div>

              {/* Aspectos de la Consulta */}
              <div className="pt-8 border-t border-gray-200">
                <label className="block text-lg font-bold text-gray-900 mb-4">
                  ¿Qué te gustó de la consulta?
                </label>
                <div className="space-y-3">
                  {[
                    { id: 'atencion', label: 'Excelente atención y empatía' },
                    { id: 'puntualidad', label: 'Fue puntual' },
                    { id: 'claridad', label: 'Explicó claramente' },
                    { id: 'resultado', label: 'Me ayudó a resolver mi problema' }
                  ].map(aspecto => (
                    <label key={aspecto.id} className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 cursor-pointer transition">
                      <input
                        type="checkbox"
                        checked={aspectos[aspecto.id as keyof typeof aspectos]}
                        onChange={(e) => setAspectos(prev => ({ ...prev, [aspecto.id]: e.target.checked }))}
                        className="w-5 h-5"
                      />
                      <span className="text-gray-700 font-medium">{aspecto.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Comentario */}
              <div className="pt-8 border-t border-gray-200">
                <label className="block text-lg font-bold text-gray-900 mb-3">
                  <MessageSquare className="w-5 h-5 inline mr-2" />
                  Comentario Adicional (Opcional)
                </label>
                <textarea
                  value={comentario}
                  onChange={(e) => setComentario(e.target.value)}
                  placeholder="Comparte tu experiencia, sugerencias o cualquier información adicional que creas relevante..."
                  rows={5}
                  maxLength={500}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm resize-none"
                />
                <p className="text-xs text-gray-500 mt-2">
                  {comentario.length}/500 caracteres
                </p>
              </div>

              {/* Confidencialidad */}
              <div className="p-4 bg-gray-100 rounded-lg">
                <p className="text-xs text-gray-600">
                  Tu calificación será visible públicamente para ayudar a otros pacientes. Tu nombre será mostrado con tu opinión.
                </p>
              </div>

              {/* Buttons */}
              <div className="flex gap-4 pt-8">
                <button
                  type="button"
                  onClick={() => router.push('/paciente/dashboard')}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-semibold"
                >
                  Omitir
                </button>
                <button
                  type="submit"
                  disabled={calificacion === 0 || loading}
                  className={`flex-1 px-6 py-3 rounded-lg font-semibold transition ${
                    calificacion === 0 || loading
                      ? 'bg-gray-400 text-white cursor-not-allowed'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  {loading ? 'Enviando...' : 'Enviar Calificación'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>

    </>
  )
}
