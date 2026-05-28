'use client'

import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

// Función auxiliar para dividir la cadena "YYYY-MM-DD HH:MM:SS"
function formatearFechaHora(fechaHoraStr: string) {
  if (!fechaHoraStr) return { fecha: '', hora: '' }
  const [fecha, hora] = fechaHoraStr.split(' ')
  const [year, month, day] = fecha.split('-')
  return {
    fecha: `${day}/${month}/${year}`,
    hora: hora ? hora.slice(0, 5) : ''
  }
}

export default function MisCitas() {
  const { user, isAuthenticated } = useAuth()
  const router = useRouter()
  const [citas, setCitas] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedCitaId, setSelectedCitaId] = useState<number | null>(null)
  const [cancellingId, setCancellingId] = useState<number | null>(null)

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
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    })
  }

  const cargarCitas = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await authFetch('/api/appointments')
      if (!res.ok) throw new Error('Error al cargar citas')
      const data = await res.json()
      setCitas(data.data || [])
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!isAuthenticated || user?.tipo !== 'paciente') {
      router.push('/login')
    } else {
      cargarCitas()
    }
  }, [isAuthenticated, user, router])

  const handleCancelClick = (citaId: number) => {
    setSelectedCitaId(citaId)
    setModalOpen(true)
  }

  const confirmCancel = async () => {
    if (!selectedCitaId) return
    setCancellingId(selectedCitaId)
    setModalOpen(false)
    try {
      const token = localStorage.getItem('medilink_token')
      // ✅ Cambio aquí: usar ruta dinámica
      const res = await fetch(`/api/appointments/${selectedCitaId}/cancel`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.message || 'Error al cancelar')
      setSuccessMsg('Cita cancelada correctamente')
      setTimeout(() => setSuccessMsg(''), 3000)
      await cargarCitas()
    } catch (err: any) {
      setError(err.message)
      setTimeout(() => setError(''), 3000)
    } finally {
      setCancellingId(null)
      setSelectedCitaId(null)
    }
  }

  const citasProximas = citas.filter(c => c.EstadoCita === 'programada' || c.EstadoCita === 'confirmada')
  const citasHistorial = citas.filter(c => c.EstadoCita === 'completada' || c.EstadoCita === 'cancelada')

  if (loading) return <div className="min-h-screen bg-gray-50 flex items-center justify-center">Cargando citas...</div>

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Modal de confirmación */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full mx-4 shadow-xl">
            <h3 className="text-lg font-bold mb-2">Cancelar cita</h3>
            <p className="text-gray-600 mb-6">¿Estás seguro de que deseas cancelar esta cita? Esta acción no se puede deshacer.</p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 transition"
              >
                No, mantener
              </button>
              <button
                onClick={confirmCancel}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
              >
                Sí, cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      <header className="bg-white border-b p-4">
        <Link href="/paciente/dashboard" className="text-2xl font-bold text-blue-600">MediLink</Link>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">Mis Citas Médicas</h1>

        {successMsg && <div className="mb-4 p-3 bg-green-100 text-green-800 rounded">{successMsg}</div>}
        {error && <div className="mb-4 p-3 bg-red-100 text-red-800 rounded">{error}</div>}

        {citasProximas.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-3">Próximas citas</h2>
            {citasProximas.map(cita => {
              const { fecha, hora } = formatearFechaHora(cita.FechaHora)
              return (
                <Card key={cita.CitaID} className="p-4 mb-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold">{cita.DoctorNombre} {cita.DoctorApellido}</h3>
                      <p className="text-sm text-gray-600">{cita.Especialidad}</p>
                      <p className="text-sm mt-2">{fecha} a las {hora}</p>
                      <p className="text-sm font-medium">${cita.CostoConsulta}</p>
                    </div>
                    <Button
                      onClick={() => handleCancelClick(cita.CitaID)}
                      disabled={cancellingId === cita.CitaID}
                      className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 text-sm"
                    >
                      {cancellingId === cita.CitaID ? 'Cancelando...' : 'Cancelar cita'}
                    </Button>
                  </div>
                </Card>
              )
            })}
          </div>
        )}

        {citasHistorial.length > 0 && (
          <div>
            <h2 className="text-xl font-semibold mb-3">Historial</h2>
            {citasHistorial.map(cita => {
              const { fecha, hora } = formatearFechaHora(cita.FechaHora)
              return (
                <Card key={cita.CitaID} className="p-4 mb-4 opacity-75">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold">{cita.DoctorNombre} {cita.DoctorApellido}</h3>
                      <p className="text-sm text-gray-600">{cita.Especialidad}</p>
                      <p className="text-sm mt-2">{fecha} a las {hora}</p>
                      <p className="text-sm font-medium">${cita.CostoConsulta}</p>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${cita.EstadoCita === 'completada' ? 'bg-blue-100 text-blue-800' : 'bg-red-100 text-red-800'}`}>
                      {cita.EstadoCita === 'completada' ? 'Completada' : 'Cancelada'}
                    </span>
                  </div>
                </Card>
              )
            })}
          </div>
        )}

        {citasProximas.length === 0 && citasHistorial.length === 0 && (
          <Card className="p-12 text-center">
            <p className="text-gray-600 mb-4">No tienes citas registradas.</p>
            <Link href="/doctores" className="text-blue-600 hover:underline">Agendar una cita</Link>
          </Card>
        )}

        <div className="mt-8">
          <Link href="/paciente/dashboard" className="text-blue-600 hover:underline">
            ← Volver al Dashboard
          </Link>
        </div>
      </main>
    </div>
  )
}