'use client'

import { useAuth } from '@/context/AuthContext'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Navbar } from '@/components/Navbar'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { Users, UserCheck } from 'lucide-react'
import { useState, useEffect } from 'react'

function AdminDashboardContent() {
  const { user } = useAuth()
  const router = useRouter()
  const [totalUsers, setTotalUsers] = useState(0)
  const [doctoresValidados, setDoctoresValidados] = useState(0)
  const [doctoresRevisión, setDoctoresRevisión] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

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
    const fetchStats = async () => {
      try {
        setLoading(true)
        setError(null)

        const statsRes = await authFetch('/api/admin/stats')
        if (!statsRes.ok) {
          if (statsRes.status === 401) {
            router.push('/login')
            throw new Error('Sesión expirada. Inicia sesión nuevamente.')
          }
          throw new Error('Error al cargar estadísticas')
        }
        const statsData = await statsRes.json()
        const stats = statsData.data || {}

        setTotalUsers(stats.totalUsers || 0)
        setDoctoresValidados(stats.approvedDoctors || 0)

        const doctoresRes = await authFetch('/api/admin/doctors/validation')
        if (doctoresRes.ok) {
          const doctoresData = await doctoresRes.json()
          setDoctoresRevisión(doctoresData.data || [])
        } else {
          console.warn('No se pudieron cargar doctores pendientes')
        }
      } catch (err) {
        console.error('[v0] Error fetching admin stats:', err)
        setError(err instanceof Error ? err.message : 'Error desconocido')
      } finally {
        setLoading(false)
      }
    }
    fetchStats()
  }, [router])

  if (!user) return null

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Panel de Administración</h1>
            <p className="text-gray-600">Gestiona usuarios y valida doctores</p>
          </div>

          {loading && (
            <div className="text-center py-12">
              <p className="text-gray-600">Cargando estadísticas...</p>
            </div>
          )}

          {error && !loading && (
            <div className="text-center py-12">
              <p className="text-red-600 mb-4">Error: {error}</p>
              <button
                onClick={() => window.location.reload()}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                Reintentar
              </button>
            </div>
          )}

          {!loading && !error && (
            <>
              <div className="grid md:grid-cols-2 gap-6 mb-12">
                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-gray-600 text-sm font-medium">Total de Usuarios</p>
                      <p className="text-3xl font-bold text-gray-900 mt-2">{totalUsers}</p>
                    </div>
                    <Users className="w-8 h-8 text-blue-600" />
                  </div>
                </div>

                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-gray-600 text-sm font-medium">Doctores Validados</p>
                      <p className="text-3xl font-bold text-gray-900 mt-2">{doctoresValidados}</p>
                    </div>
                    <UserCheck className="w-8 h-8 text-green-600" />
                  </div>
                </div>
              </div>

              <div className="grid lg:grid-cols-1 gap-12 mb-12">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">Doctores Pendientes</h2>
                    <Link href="/admin/validar-doctores" className="text-blue-600 hover:text-blue-700 font-semibold text-sm">
                      Ver todo →
                    </Link>
                  </div>

                  {doctoresRevisión.length > 0 ? (
                    <div className="space-y-4">
                      {doctoresRevisión.map((doctor) => (
                        <div key={doctor.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <h4 className="font-bold text-gray-900">{doctor.nombre}</h4>
                              <p className="text-sm text-gray-600">{doctor.especialidad}</p>
                            </div>
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                doctor.estatus === 'completo'
                                  ? 'bg-green-100 text-green-700'
                                  : 'bg-yellow-100 text-yellow-700'
                              }`}
                            >
                              {doctor.estatus === 'completo' ? 'Completo' : 'Incompleto'}
                            </span>
                          </div>
                          <p className="text-xs text-gray-600 mb-3">Enviado {doctor.fecha}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-600">
                      <p>No hay doctores pendientes de validación</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6 mb-12">
                <Link href="/admin/gestionar-usuarios" className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition border border-gray-200 group">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4 group-hover:bg-blue-200 transition">
                    <Users className="w-6 h-6 text-blue-600" />
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">Gestionar Usuarios</h3>
                  <p className="text-sm text-gray-600">Ver y editar perfiles de usuarios</p>
                </Link>

                <Link href="/admin/validar-doctores" className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition border border-gray-200 group">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4 group-hover:bg-green-200 transition">
                    <UserCheck className="w-6 h-6 text-green-600" />
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">Validar Doctores</h3>
                  <p className="text-sm text-gray-600">Revisar perfiles de médicos</p>
                </Link>
              </div>
            </>
          )}
        </div>
      </main>
    </>
  )
}

export default function AdminDashboard() {
  return (
    <ProtectedRoute requiredRole="admin">
      <AdminDashboardContent />
    </ProtectedRoute>
  )
}