'use client'

import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Card } from '@/components/ui/card'
import { ArrowLeft, Calendar, Clock, User, Stethoscope, AlertCircle } from 'lucide-react'

interface Cita {
  CitaID: number
  FechaHora: string
  EstadoCita: string
  DoctorNombre: string
  DoctorApellido: string
  Especialidad: string
  CostoConsulta: number
}

export default function ExpedientePaciente() {
  const { user, isAuthenticated } = useAuth()
  const router = useRouter()
  const [citas, setCitas] = useState<Cita[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!isAuthenticated || user?.tipo !== 'paciente') {
      router.push('/login')
    }
  }, [isAuthenticated, user, router])

  const authFetch = async (url: string, options: RequestInit = {}) => {
    const token = localStorage.getItem('medilink_token')
    if (!token) {
      router.push('/login')
      throw new Error('No autenticado')
    }
    return fetch(url, {
      ...options,
      headers: {
        ...options.headers,
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
  }

  useEffect(() => {
    const fetchCitas = async () => {
      if (!user) return
      try {
        setLoading(true)
        setError(null)
        const res = await authFetch('/api/appointments')
        if (!res.ok) throw new Error('Error al cargar el historial')
        const data = await res.json()
        setCitas(data.data || [])
      } catch (err) {
        console.error('Error fetching citas:', err)
        setError('No se pudo cargar el historial de citas')
      } finally {
        setLoading(false)
      }
    }
    fetchCitas()
  }, [user])

  // Función para obtener el color y texto del estado
  const getEstadoInfo = (estado: string) => {
    switch (estado.toLowerCase()) {
      case 'programada':
        return { label: 'Programada', className: 'bg-blue-100 text-blue-800' }
      case 'confirmada':
        return { label: 'Confirmada', className: 'bg-green-100 text-green-800' }
      case 'completada':
        return { label: 'Completada', className: 'bg-gray-100 text-gray-800' }
      case 'cancelada':
        return { label: 'Cancelada', className: 'bg-red-100 text-red-800' }
      default:
        return { label: estado, className: 'bg-gray-100 text-gray-800' }
    }
  }

  if (!user) return null

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">Cargando historial...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center flex-col gap-4">
        <p className="text-red-600">{error}</p>
        <button onClick={() => window.location.reload()} className="px-4 py-2 bg-blue-600 text-white rounded-lg">
          Reintentar
        </button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/paciente/dashboard" className="text-3xl font-bold text-blue-600">MediLink</Link>
          <Link href="/paciente/dashboard" className="flex items-center gap-2 text-gray-700 hover:text-gray-900 font-medium transition">
            <ArrowLeft className="w-5 h-5" />
            Volver
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Mi Historial de Citas</h1>
          <p className="text-gray-600">Consulta todas tus citas médicas pasadas y futuras</p>
        </div>

        {citas.length === 0 ? (
          <Card className="p-12 text-center">
            <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-4">No tienes citas registradas aún.</p>
            <Link href="/paciente/buscar" className="text-blue-600 hover:underline">
              Agendar una cita
            </Link>
          </Card>
        ) : (
          <div className="space-y-4">
            {citas.map(cita => {
              const fecha = new Date(cita.FechaHora)
              const fechaStr = fecha.toLocaleDateString('es-SV')
              const horaStr = fecha.toLocaleTimeString('es-SV', { hour: '2-digit', minute: '2-digit' })
              const estadoInfo = getEstadoInfo(cita.EstadoCita)
              return (
                <Card key={cita.CitaID} className="p-6 hover:shadow-md transition">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <User className="w-5 h-5 text-blue-600" />
                        <h3 className="text-lg font-bold text-gray-900">
                          {cita.DoctorNombre} {cita.DoctorApellido}
                        </h3>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                        <Stethoscope className="w-4 h-4" />
                        {cita.Especialidad}
                      </div>
                      <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" /> {fechaStr}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" /> {horaStr}
                        </div>
                      </div>
                      <div className="mt-2 text-sm font-medium">
                        Costo: ${cita.CostoConsulta}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${estadoInfo.className}`}>
                        {estadoInfo.label}
                      </span>
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>
        )}

        <div className="mt-12 pt-8 border-t border-gray-200">
          <Link href="/paciente/dashboard" className="text-blue-600 hover:text-blue-700 font-semibold">
            ← Volver al Dashboard
          </Link>
        </div>
      </main>
    </div>
  )
}