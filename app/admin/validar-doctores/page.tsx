'use client'

import { useAuth } from '@/context/AuthContext'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Navbar } from '@/components/Navbar'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { ArrowLeft, CheckCircle, XCircle, Clock, User, Briefcase, MapPin, Award } from 'lucide-react'

interface Doctor {
  id: string
  nombre: string
  email: string
  especialidad: string
  profesion: string
  ubicacion: string
  cedula: string
  estado: 'pendiente' | 'aprobado' | 'rechazado'
  fechaRegistro: string
  fechaValidacion?: string
  documentos: {
    cedula: boolean
    titulo: boolean
    licencia: boolean
  }
}

function ValidarDoctoresContent() {
  const { user } = useAuth()
  const router = useRouter()
  const [doctores, setDoctores] = useState<Doctor[]>([])
  const [filtro, setFiltro] = useState<'todos' | 'pendiente' | 'aprobado' | 'rechazado'>('todos')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  const authFetch = async (url: string, options: RequestInit = {}) => {
    const token = localStorage.getItem('medilink_token')
    if (!token) {
      throw new Error('No hay token. Inicia sesión nuevamente.')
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

  const cargarDoctores = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await authFetch('/api/admin/doctors/validation')
      if (!res.ok) {
        const errorText = await res.text()
        throw new Error(`Error ${res.status}: ${errorText}`)
      }
      const data = await res.json()
      setDoctores(data.data || [])
    } catch (err) {
      console.error(err)
      setError(err instanceof Error ? err.message : 'Error desconocido')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    cargarDoctores()
  }, [])

  const cambiarEstadoDoctor = async (id: string, nuevoEstado: 'aprobado' | 'rechazado') => {
    setError(null)
    setSuccessMsg(null)
    try {
      const res = await authFetch(`/api/admin/doctors/${id}/validate`, {
        method: 'PUT',
        body: JSON.stringify({ decision: nuevoEstado, motivoRechazo: nuevoEstado === 'rechazado' ? 'Acción administrativa' : null })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || `Error al ${nuevoEstado === 'aprobado' ? 'aprobar' : 'rechazar'}`)
      setSuccessMsg(`Doctor ${nuevoEstado === 'aprobado' ? 'aprobado' : 'rechazado'} correctamente`)
      setTimeout(() => setSuccessMsg(null), 3000)
      cargarDoctores() // recargar lista
    } catch (err) {
      console.error(err)
      setError(err instanceof Error ? err.message : `Error al ${nuevoEstado === 'aprobado' ? 'aprobar' : 'rechazar'}`)
      setTimeout(() => setError(null), 3000)
    }
  }

  const doctoresFiltrados = doctores.filter(d => filtro === 'todos' || d.estado === filtro)

  if (!user) return null

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 py-12">
        {/* Botón volver con cursor pointer */}
        <div className="mb-6">
          <button
            onClick={() => router.push('/admin/dashboard')}
            className="inline-flex items-center gap-2 text-gray-700 hover:text-gray-900 font-medium transition cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
            Volver al Dashboard
          </button>
        </div>

        <div className="mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Validación de Doctores</h1>
          <p className="text-gray-600">Revisa y valida la información de doctores en espera de aprobación</p>
        </div>

        {successMsg && (
          <div className="mb-6 p-4 bg-green-100 text-green-800 rounded-lg border border-green-200">
            {successMsg}
          </div>
        )}
        {error && (
          <div className="mb-6 p-4 bg-red-100 text-red-800 rounded-lg border border-red-200">
            {error}
          </div>
        )}

        {/* Filtros */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setFiltro('todos')}
              className={`px-6 py-2 rounded-lg font-medium transition ${
                filtro === 'todos' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Todos ({doctores.length})
            </button>
            <button
              onClick={() => setFiltro('pendiente')}
              className={`px-6 py-2 rounded-lg font-medium transition ${
                filtro === 'pendiente' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Pendientes ({doctores.filter(d => d.estado === 'pendiente').length})
            </button>
            <button
              onClick={() => setFiltro('aprobado')}
              className={`px-6 py-2 rounded-lg font-medium transition ${
                filtro === 'aprobado' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Aprobados ({doctores.filter(d => d.estado === 'aprobado').length})
            </button>
            <button
              onClick={() => setFiltro('rechazado')}
              className={`px-6 py-2 rounded-lg font-medium transition ${
                filtro === 'rechazado' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Rechazados ({doctores.filter(d => d.estado === 'rechazado').length})
            </button>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12 text-gray-600">Cargando doctores...</div>
        ) : doctoresFiltrados.length === 0 ? (
          <div className="text-center py-12 text-gray-600">
            <User className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>No hay doctores para mostrar</p>
          </div>
        ) : (
          <div className="space-y-6">
            {doctoresFiltrados.map(doctor => (
              <div key={doctor.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 hover:shadow-md transition">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                      {doctor.nombre}
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        doctor.estado === 'aprobado' ? 'bg-green-100 text-green-700' :
                        doctor.estado === 'rechazado' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {doctor.estado === 'aprobado' && <><CheckCircle className="w-3 h-3 inline mr-1" /> Aprobado</>}
                        {doctor.estado === 'rechazado' && <><XCircle className="w-3 h-3 inline mr-1" /> Rechazado</>}
                        {doctor.estado === 'pendiente' && <><Clock className="w-3 h-3 inline mr-1" /> Pendiente</>}
                      </span>
                    </h3>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">Registrado: {doctor.fechaRegistro}</p>
                    {doctor.fechaValidacion && <p className="text-sm text-gray-600">Validado: {doctor.fechaValidacion}</p>}
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6 mb-8">
                  <div><p className="text-sm text-gray-600 mb-2">Email</p><p className="font-medium text-gray-900">{doctor.email}</p></div>
                  <div><p className="text-sm text-gray-600 mb-2">Cédula / Nº Junta</p><p className="font-medium text-gray-900">{doctor.cedula}</p></div>
                  <div><p className="text-sm text-gray-600 mb-2">Profesión</p><p className="font-medium text-gray-900 flex items-center gap-2"><Briefcase className="w-4 h-4" />{doctor.profesion}</p></div>
                  <div><p className="text-sm text-gray-600 mb-2">Especialidad</p><p className="font-medium text-gray-900 flex items-center gap-2"><Award className="w-4 h-4" />{doctor.especialidad}</p></div>
                  <div><p className="text-sm text-gray-600 mb-2">Ubicación</p><p className="font-medium text-gray-900 flex items-center gap-2"><MapPin className="w-4 h-4" />{doctor.ubicacion}</p></div>
                </div>

                <div className="border-t border-gray-200 pt-6 mb-8">
                  <h4 className="font-bold text-gray-900 mb-4">Documentos Verificados</h4>
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      {doctor.documentos.cedula ? <CheckCircle className="w-5 h-5 text-green-600" /> : <XCircle className="w-5 h-5 text-red-600" />}
                      <span className="text-gray-900">Cédula / Identificación</span>
                    </div>
                    <div className="flex items-center gap-3">
                      {doctor.documentos.titulo ? <CheckCircle className="w-5 h-5 text-green-600" /> : <XCircle className="w-5 h-5 text-red-600" />}
                      <span className="text-gray-900">Título Profesional</span>
                    </div>
                    <div className="flex items-center gap-3">
                      {doctor.documentos.licencia ? <CheckCircle className="w-5 h-5 text-green-600" /> : <XCircle className="w-5 h-5 text-red-600" />}
                      <span className="text-gray-900">Licencia / Junta</span>
                    </div>
                  </div>
                </div>

                {/* Botones según estado: Siempre mostrar ambos para permitir cambiar */}
                <div className="flex gap-4">
                  {doctor.estado !== 'aprobado' && (
                    <button
                      onClick={() => cambiarEstadoDoctor(doctor.id, 'aprobado')}
                      className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-semibold flex items-center justify-center gap-2"
                    >
                      <CheckCircle className="w-5 h-5" />
                      Aprobar
                    </button>
                  )}
                  {doctor.estado !== 'rechazado' && (
                    <button
                      onClick={() => cambiarEstadoDoctor(doctor.id, 'rechazado')}
                      className="flex-1 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-semibold flex items-center justify-center gap-2"
                    >
                      <XCircle className="w-5 h-5" />
                      Rechazar
                    </button>
                  )}
                  {/* Si está aprobado, mostramos solo Rechazar; si está rechazado, solo Aprobar; si está pendiente, ambos */}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

export default function ValidarDoctoresPage() {
  return (
    <ProtectedRoute requiredRole="admin">
      <ValidarDoctoresContent />
    </ProtectedRoute>
  )
}