'use client'

import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Navbar } from '@/components/Navbar'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { ArrowLeft, Search, RefreshCw, AlertCircle } from 'lucide-react'

interface Usuario {
  id: string
  nombre: string
  apellido?: string
  email: string
  tipo: 'paciente' | 'doctor' | 'admin'
  especialidad?: string
}

function GestionarUsuariosContent() {
  const { user } = useAuth()
  const router = useRouter()
  const [usuarios, setUsuarios] = useState<Usuario[]>([])
  const [busqueda, setBusqueda] = useState('')
  const [filtroTipo, setFiltroTipo] = useState<'todos' | 'paciente' | 'doctor' | 'admin'>('todos')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const authFetch = async (url: string) => {
    const token = localStorage.getItem('medilink_token')
    if (!token) {
      router.push('/login')
      throw new Error('No autenticado')
    }
    return fetch(url, {
      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
    })
  }

  const cargarUsuarios = async () => {
    setLoading(true)
    setError(null)
    try {
      let url = '/api/admin/users?'
      if (filtroTipo !== 'todos') url += `tipo=${filtroTipo}`
      const res = await authFetch(url)
      if (!res.ok) throw new Error('Error al cargar usuarios')
      const data = await res.json()
      setUsuarios(data.data.data || [])
    } catch (err) {
      console.error(err)
      setError('No se pudieron cargar los usuarios')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    cargarUsuarios()
  }, [filtroTipo])

  const usuariosFiltrados = usuarios.filter(u => {
    const nombreCompleto = `${u.nombre} ${u.apellido || ''}`.toLowerCase()
    return nombreCompleto.includes(busqueda.toLowerCase()) || u.email.toLowerCase().includes(busqueda.toLowerCase())
  })

  if (!user) return null

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="mb-8 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/admin/dashboard" className="flex items-center gap-2 text-gray-700 hover:text-gray-900">
                <ArrowLeft className="w-5 h-5" />
                Volver
              </Link>
            </div>
            <button
              onClick={cargarUsuarios}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              <RefreshCw className="w-4 h-4" />
              Actualizar
            </button>
          </div>

          <div className="mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Gestionar Usuarios</h1>
            <p className="text-gray-600">Base de datos completa de pacientes y doctores</p>
          </div>

          {/* Filtros */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1">
                <label className="block text-sm font-semibold text-gray-800 mb-2">Buscar</label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    placeholder="Nombre o email..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
              <div className="w-full lg:w-48">
                <label className="block text-sm font-semibold text-gray-800 mb-2">Filtrar por tipo</label>
                <select
                  value={filtroTipo}
                  onChange={(e) => setFiltroTipo(e.target.value as any)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="todos">Todos</option>
                  <option value="paciente">Pacientes</option>
                  <option value="doctor">Doctores</option>
                  <option value="admin">Administradores</option>
                </select>
              </div>
            </div>
          </div>

          {/* Tabla */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            {loading ? (
              <div className="text-center py-12 text-gray-600">Cargando usuarios...</div>
            ) : error ? (
              <div className="text-center py-12 text-red-600">{error}</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Nombre</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Email</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Tipo</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Especialidad</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usuariosFiltrados.map(usuario => (
                      <tr key={usuario.id} className="border-b border-gray-200 hover:bg-gray-50 transition">
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">{usuario.nombre} {usuario.apellido || ''}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{usuario.email}</td>
                        <td className="px-6 py-4 text-sm">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            usuario.tipo === 'doctor'
                              ? 'bg-blue-100 text-blue-700'
                              : usuario.tipo === 'admin'
                              ? 'bg-purple-100 text-purple-700'
                              : 'bg-gray-100 text-gray-700'
                          }`}>
                            {usuario.tipo === 'doctor' ? 'Doctor' : usuario.tipo === 'admin' ? 'Administrador' : 'Paciente'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">{usuario.especialidad || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {!loading && !error && usuariosFiltrados.length === 0 && (
              <div className="text-center py-12 text-gray-600">
                <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>No hay usuarios que coincidan con los criterios</p>
              </div>
            )}
          </div>

          {/* Stats */}
          <div className="grid md:grid-cols-3 gap-6 mt-12">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <p className="text-gray-600 text-sm font-medium mb-2">Total de Usuarios</p>
              <p className="text-3xl font-bold text-gray-900">{usuarios.length}</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <p className="text-gray-600 text-sm font-medium mb-2">Pacientes</p>
              <p className="text-3xl font-bold text-gray-900">{usuarios.filter(u => u.tipo === 'paciente').length}</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <p className="text-gray-600 text-sm font-medium mb-2">Doctores</p>
              <p className="text-3xl font-bold text-gray-900">{usuarios.filter(u => u.tipo === 'doctor').length}</p>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}

export default function GestionarUsuariosPage() {
  return (
    <ProtectedRoute requiredRole="admin">
      <GestionarUsuariosContent />
    </ProtectedRoute>
  )
}