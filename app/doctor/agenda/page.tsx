'use client'

import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import Link from 'next/link'
import { Card } from '@/components/ui/card'

export default function DoctorAgenda() {
  const { user, isAuthenticated } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isAuthenticated || user?.tipo !== 'doctor') {
      router.push('/login')
    }
  }, [isAuthenticated, user, router])

  const dias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes']
  const horarios = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00']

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
        <h1 className="text-4xl font-bold text-gray-900 mb-8">Mi Agenda</h1>

        <Card className="p-8 border-0 shadow-md mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Horarios Disponibles</h2>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-4 px-4 font-semibold text-gray-900">Día</th>
                  {horarios.map(h => (
                    <th key={h} className="text-center py-4 px-4 font-semibold text-gray-900">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {dias.map(dia => (
                  <tr key={dia} className="border-b border-gray-200">
                    <td className="py-4 px-4 font-medium text-gray-900">{dia}</td>
                    {horarios.map(h => (
                      <td key={`${dia}-${h}`} className="text-center py-4 px-4">
                        <button className="w-12 h-12 rounded-lg bg-green-100 text-green-700 font-semibold hover:bg-green-200 transition">
                          ✓
                        </button>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-gray-600 text-sm mt-6">Verde = Disponible | Gris = No disponible</p>
        </Card>

        <Link href="/doctor/dashboard" className="text-blue-600 hover:text-blue-700 font-semibold">
          ← Volver al Dashboard
        </Link>
      </main>
    </div>
  )
}
