'use client'

import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Card } from '@/components/ui/card'

export default function DoctorCitas() {
  const { user, isAuthenticated } = useAuth()
  const router = useRouter()
  const [citas, setCitas] = useState<any[]>([])
  const [tab, setTab] = useState('nuevas')

  useEffect(() => {
    if (!isAuthenticated || user?.tipo !== 'doctor') {
      router.push('/login')
    } else {
      const citasGuardadas = JSON.parse(localStorage.getItem('medilink_citas') || '[]')
      const misCitas = citasGuardadas.filter((c: any) => c.doctorId === user.id)
      setCitas(misCitas)
    }
  }, [isAuthenticated, user, router])

  const citasNuevas = citas.filter(c => c.estado === 'pendiente')
  const citasConfirmadas = citas.filter(c => c.estado === 'confirmada')
  const citasHistorial = citas.filter(c => c.estado === 'completada' || c.estado === 'cancelada')

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/doctor/dashboard" className="text-3xl font-bold text-blue-600">MediLink</Link>
          <button
            onClick={() => {
              localStorage.removeItem('medilink_user')
              router.push('/')
            }}
            className="text-red-600 hover:text-red-700 font-medium transition"
          >
            Cerrar Sesión
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-8">Mis Citas</h1>

        <div className="flex gap-4 mb-8">
          <button
            onClick={() => setTab('nuevas')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              tab === 'nuevas' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'
            }`}
          >
            Nuevas ({citasNuevas.length})
          </button>
          <button
            onClick={() => setTab('confirmadas')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              tab === 'confirmadas' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'
            }`}
          >
            Confirmadas ({citasConfirmadas.length})
          </button>
          <button
            onClick={() => setTab('historial')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              tab === 'historial' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'
            }`}
          >
            Historial ({citasHistorial.length})
          </button>
        </div>

        {tab === 'nuevas' && (
          <div className="space-y-4">
            {citasNuevas.length > 0 ? (
              citasNuevas.map((cita: any) => (
                <Card key={cita.id} className="p-6 border-0 shadow-md">
                  <p className="font-bold text-gray-900 mb-2">Paciente ID: {cita.pacienteId}</p>
                  <p className="text-gray-600">{new Date(cita.fecha).toLocaleDateString('es-DO')} a las {cita.hora}</p>
                </Card>
              ))
            ) : (
              <Card className="p-12 text-center border-0 shadow-md">
                <p className="text-gray-600">No tienes nuevas solicitudes</p>
              </Card>
            )}
          </div>
        )}

        {tab === 'confirmadas' && (
          <div className="space-y-4">
            {citasConfirmadas.length > 0 ? (
              citasConfirmadas.map((cita: any) => (
                <Card key={cita.id} className="p-6 border-0 shadow-md">
                  <p className="font-bold text-gray-900 mb-2">Paciente ID: {cita.pacienteId}</p>
                  <p className="text-gray-600">{new Date(cita.fecha).toLocaleDateString('es-DO')} a las {cita.hora}</p>
                  <span className="inline-block mt-4 bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-semibold">Confirmada</span>
                </Card>
              ))
            ) : (
              <Card className="p-12 text-center border-0 shadow-md">
                <p className="text-gray-600">No tienes citas confirmadas</p>
              </Card>
            )}
          </div>
        )}

        {tab === 'historial' && (
          <Card className="p-12 text-center border-0 shadow-md">
            <p className="text-gray-600">Historial vacío</p>
          </Card>
        )}

        <Link href="/doctor/dashboard" className="mt-8 text-blue-600 hover:text-blue-700 font-semibold">
          ← Volver al Dashboard
        </Link>
      </main>
    </div>
  )
}
