'use client'

import { useAuth } from '@/context/AuthContext'
import { useRouter, useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Card } from '@/components/ui/card'

type Doctor = {
  DoctorID: number
  UsuarioID?: number
  Nombre: string
  Apellido: string
  Email?: string
  Telefono?: string
  FotoPerfil?: string
  EspecialidadNombre: string
  DepartamentoNombre?: string
  MunicipioNombre?: string
  Profesion?: string
  NumeroLicencia?: string
  Bio?: string
  Experiencia?: number
  ConsultaFija: number
  PrecioConsultaVideo?: number
  PrecioConsultaLlamada?: number
  EstadoValidacion?: string
  EstaEnLinea?: boolean
  DisponibleVideo?: boolean
  DisponibleLlamada?: boolean
}

export default function PerfilDoctor() {
  const auth = useAuth()
  const router = useRouter()
  const params = useParams()

  const rawId = params?.id
  const doctorId = Array.isArray(rawId) ? rawId[0] : rawId

  const [doctor, setDoctor] = useState<Doctor | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (auth?.isAuthenticated === false) {
      router.push('/login')
    }
  }, [auth?.isAuthenticated, router])

  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        if (!doctorId) {
          setError('ID de doctor no válido')
          setLoading(false)
          return
        }

        setLoading(true)
        setError(null)

        const res = await fetch(`/api/doctors/${doctorId}`, {
          method: 'GET',
          cache: 'no-store',
        })

        const data = await res.json()

        if (!res.ok) {
          throw new Error(
            data?.message ||
            data?.error?.message ||
            'Doctor no encontrado'
          )
        }

        setDoctor(data?.data?.doctor ?? null)
      } catch (err) {
        console.error('[PerfilDoctor] Error:', err)
        setError(err instanceof Error ? err.message : 'Error desconocido')
      } finally {
        setLoading(false)
      }
    }

    fetchDoctor()
  }, [doctorId])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white border-b border-gray-200">
          <div className="max-w-6xl mx-auto px-6 py-4">
            <Link href="/doctores" className="text-3xl font-bold text-blue-600">
              MediLink
            </Link>
          </div>
        </header>

        <main className="max-w-6xl mx-auto px-6 py-12 text-center">
          <p className="text-gray-600">Cargando perfil del doctor...</p>
        </main>
      </div>
    )
  }

  if (error || !doctor) {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white border-b border-gray-200">
          <div className="max-w-6xl mx-auto px-6 py-4">
            <Link href="/doctores" className="text-3xl font-bold text-blue-600">
              MediLink
            </Link>
          </div>
        </header>

        <main className="max-w-6xl mx-auto px-6 py-12 text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Doctor no encontrado</h1>
          <p className="text-gray-600 mb-6">
            {error || 'No se pudo cargar la información del doctor.'}
          </p>
          <Link href="/doctores" className="text-blue-600 hover:text-blue-700 font-semibold">
            Volver al directorio
          </Link>
        </main>
      </div>
    )
  }

  const nombreCompleto = `${doctor.Nombre} ${doctor.Apellido}`
  const ubicacion = [doctor.MunicipioNombre, doctor.DepartamentoNombre].filter(Boolean).join(', ')

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/doctores" className="text-3xl font-bold text-blue-600">
            MediLink
          </Link>

          <button
            onClick={() => {
              localStorage.removeItem('medilink_user')
              localStorage.removeItem('medilink_token')
              router.push('/')
            }}
            className="text-red-600 hover:text-red-700 font-medium transition"
          >
            Cerrar Sesión
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12">
        <Link href="/doctores" className="text-blue-600 hover:text-blue-700 font-semibold mb-8 block">
          ← Volver al directorio
        </Link>

        <Card className="p-8 mb-8 bg-gradient-to-r from-blue-600 to-blue-400 text-white border-0 shadow-lg">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
            <div>
              <h1 className="text-4xl font-bold mb-2">{nombreCompleto}</h1>
              <p className="text-xl text-blue-100 mb-4">{doctor.EspecialidadNombre}</p>

              <div className="flex flex-col sm:flex-row gap-6">
                <div>
                  <p className="text-3xl font-bold">${doctor.ConsultaFija}</p>
                  <p className="text-blue-100 text-sm">tarifa referencial por consulta</p>
                </div>
                {/* Eliminadas las estrellas */}
              </div>
            </div>

            <div className="text-left md:text-right">
              <p className="text-blue-100 mb-2">📍 {ubicacion || 'Ubicación no disponible'}</p>
              <p className="text-blue-100">{doctor.Profesion || 'Profesional de la salud'}</p>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <div className="md:col-span-2">
            <Card className="p-6 border-0 shadow-md mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Sobre {doctor.Nombre}</h2>
              <p className="text-gray-600 leading-relaxed">
                {doctor.Bio || 'Este profesional aún no ha agregado una biografía.'}
              </p>
            </Card>

            <Card className="p-6 border-0 shadow-md">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Experiencia y Certificaciones</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">Licencia Médica</h3>
                  <p className="text-gray-600">{doctor.NumeroLicencia || 'Verificada y activa'}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">Años de Experiencia</h3>
                  <p className="text-gray-600">{doctor.Experiencia ? `${doctor.Experiencia} años` : 'No especificado'}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">Profesión</h3>
                  <p className="text-gray-600">{doctor.Profesion || 'No especificada'}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">Especialidad</h3>
                  <p className="text-gray-600">{doctor.EspecialidadNombre}</p>
                </div>
              </div>
            </Card>
          </div>

          <div>
            <Card className="p-6 border-0 shadow-md sticky top-24">
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Reservar Cita</h3>
              <div className="space-y-4 mb-6">
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-sm text-gray-600 mb-2">Disponibilidad:</p>
                  <p className="font-semibold text-gray-900">Disponible esta semana</p>
                  <p className="text-xs text-gray-600 mt-1">
                    La coordinación se realiza directamente con el doctor
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-2">Tarifa referencial:</p>
                  <p className="text-2xl font-bold text-gray-900">${doctor.ConsultaFija}</p>
                  <p className="text-xs text-gray-500 mt-1">El pago no se realiza en la plataforma</p>
                </div>
                <Link
                  href={`/agendar/${doctor.DoctorID}`}
                  className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 font-semibold text-center block transition"
                >
                  Reservar Cita
                </Link>
              </div>
            </Card>
          </div>
        </div>

        {/* Eliminada completamente la sección de Reseñas de Pacientes */}
      </main>
    </div>
  )
}