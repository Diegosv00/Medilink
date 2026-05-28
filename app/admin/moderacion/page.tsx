'use client'

import { useAuth } from '@/context/AuthContext'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Navbar } from '@/components/Navbar'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { ArrowLeft, AlertTriangle, Eye, Trash2, CheckCircle, Clock, Filter } from 'lucide-react'

interface Reporte {
  id: string
  titulo: string
  descripcion: string
  usuario: {
    nombre: string
    email: string
    tipo: 'paciente' | 'doctor'
  }
  reportadoPor: {
    nombre: string
    email: string
  }
  fecha: string
  estado: 'nuevo' | 'en_revision' | 'resuelto' | 'desestimado'
  evidencia?: string
  severidad: 'baja' | 'media' | 'alta'
  accion?: string
}

function ModeracionContent() {
  const { user } = useAuth()
  const [reportes, setReportes] = useState<Reporte[]>([
    {
      id: '1',
      titulo: 'Comportamiento Inapropiado',
      descripcion: 'El usuario envió mensajes ofensivos a través de la plataforma',
      usuario: { nombre: 'Juan Pérez', email: 'juan@email.com', tipo: 'paciente' },
      reportadoPor: { nombre: 'Ana García', email: 'ana@email.com' },
      fecha: '2024-05-19',
      estado: 'nuevo',
      severidad: 'media',
      evidencia: 'Captura de pantalla disponible'
    },
    {
      id: '2',
      titulo: 'Fraude Potencial',
      descripcion: 'Usuario realiza múltiples pagos con tarjetas diferentes en corto tiempo',
      usuario: { nombre: 'María López', email: 'maria@email.com', tipo: 'paciente' },
      reportadoPor: { nombre: 'Sistema', email: 'sistema@medilink.com' },
      fecha: '2024-05-18',
      estado: 'en_revision',
      severidad: 'alta',
      accion: 'Cuenta suspendida temporalmente'
    },
    {
      id: '3',
      titulo: 'Contenido Inapropiado en Perfil',
      descripcion: 'El doctor tiene descripciones sexualmente explícitas en su perfil',
      usuario: { nombre: 'Dr. Carlos López', email: 'carlos.doc@email.com', tipo: 'doctor' },
      reportadoPor: { nombre: 'Roberto Díaz', email: 'roberto@email.com' },
      fecha: '2024-05-17',
      estado: 'resuelto',
      severidad: 'alta',
      accion: 'Perfil editado y usuario advertido'
    },
    {
      id: '4',
      titulo: 'Información Médica Compartida',
      descripcion: 'Presunta violación de privacidad HIPAA',
      usuario: { nombre: 'Dra. Ana Martínez', email: 'ana.doc@email.com', tipo: 'doctor' },
      reportadoPor: { nombre: 'Sistema', email: 'sistema@medilink.com' },
      fecha: '2024-05-16',
      estado: 'resuelto',
      severidad: 'alta',
      accion: 'Licencia revocada'
    },
    {
      id: '5',
      titulo: 'Spam de Promociones',
      descripcion: 'El usuario envía constantemente ofertas y promociones no solicitadas',
      usuario: { nombre: 'Marco Ruiz', email: 'marco@email.com', tipo: 'paciente' },
      reportadoPor: { nombre: 'Sistema', email: 'sistema@medilink.com' },
      fecha: '2024-05-15',
      estado: 'desestimado',
      severidad: 'baja',
      accion: 'No cumple criterios de violación'
    }
  ])
  const [filtro, setFiltro] = useState<'todos' | 'nuevo' | 'en_revision' | 'resuelto'>('todos')
  const [selectedReporte, setSelectedReporte] = useState<Reporte | null>(null)

  const reportesFiltrados = reportes.filter(r => filtro === 'todos' || r.estado === filtro)

  const actualizarEstado = (id: string, nuevoEstado: 'resuelto' | 'en_revision' | 'desestimado') => {
    setReportes(reportes.map(r => 
      r.id === id ? {...r, estado: nuevoEstado} : r
    ))
    console.log('[v0] Reporte actualizado:', id, nuevoEstado)
  }

  const agregarAccion = (id: string, accion: string) => {
    setReportes(reportes.map(r => 
      r.id === id ? {...r, accion, estado: 'resuelto'} : r
    ))
    console.log('[v0] Acción agregada al reporte:', id)
  }

  if (!user) return null

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 py-12">
          {/* Header */}
          <div className="mb-8 flex items-center gap-4">
            <Link href="/admin/dashboard" className="flex items-center gap-2 text-gray-700 hover:text-gray-900">
              <ArrowLeft className="w-5 h-5" />
              Volver
            </Link>
          </div>

          <div className="mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Moderación de Contenido</h1>
            <p className="text-gray-600">Revisa y resuelve reportes de usuarios</p>
          </div>

          {/* Filtros */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
            <div className="flex gap-2 flex-wrap items-center">
              <Filter className="w-5 h-5 text-gray-600" />
              {(['todos', 'nuevo', 'en_revision', 'resuelto'] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setFiltro(f)}
                  className={`px-6 py-2 rounded-lg font-medium transition ${
                    filtro === f
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {f === 'nuevo' && `Nuevos (${reportes.filter(r => r.estado === 'nuevo').length})`}
                  {f === 'en_revision' && `En Revisión (${reportes.filter(r => r.estado === 'en_revision').length})`}
                  {f === 'resuelto' && `Resueltos (${reportes.filter(r => r.estado === 'resuelto').length})`}
                  {f === 'todos' && 'Todos'}
                </button>
              ))}
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Lista de Reportes */}
            <div className="lg:col-span-2 space-y-4">
              {reportesFiltrados.map(reporte => (
                <div
                  key={reporte.id}
                  onClick={() => setSelectedReporte(reporte)}
                  className={`bg-white rounded-xl shadow-sm border border-gray-200 p-6 cursor-pointer hover:shadow-md transition ${
                    selectedReporte?.id === reporte.id ? 'border-blue-500 bg-blue-50' : ''
                  }`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                        <AlertTriangle className={`w-5 h-5 ${
                          reporte.severidad === 'alta' ? 'text-red-600' :
                          reporte.severidad === 'media' ? 'text-yellow-600' :
                          'text-blue-600'
                        }`} />
                        {reporte.titulo}
                      </h3>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      reporte.estado === 'nuevo'
                        ? 'bg-red-100 text-red-700'
                        : reporte.estado === 'en_revision'
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-green-100 text-green-700'
                    }`}>
                      {reporte.estado === 'nuevo' && 'Nuevo'}
                      {reporte.estado === 'en_revision' && 'En Revisión'}
                      {reporte.estado === 'resuelto' && 'Resuelto'}
                      {reporte.estado === 'desestimado' && 'Desestimado'}
                    </span>
                  </div>

                  <p className="text-gray-600 text-sm mb-3">{reporte.descripcion}</p>
                  <p className="text-xs text-gray-500 mb-3">Reportado por: {reporte.reportadoPor.nombre}</p>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600">{reporte.fecha}</span>
                    <span className={`text-xs font-semibold px-2 py-1 rounded ${
                      reporte.severidad === 'alta' ? 'bg-red-100 text-red-700' :
                      reporte.severidad === 'media' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-blue-100 text-blue-700'
                    }`}>
                      Severidad: {reporte.severidad.toUpperCase()}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Detalles del Reporte Seleccionado */}
            {selectedReporte && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-6">Detalles del Reporte</h3>

                <div className="space-y-6">
                  {/* Usuario Reportado */}
                  <div className="border-b border-gray-200 pb-4">
                    <p className="text-sm font-semibold text-gray-600 mb-2">USUARIO REPORTADO</p>
                    <p className="font-medium text-gray-900">{selectedReporte.usuario.nombre}</p>
                    <p className="text-sm text-gray-600">{selectedReporte.usuario.email}</p>
                    <p className="text-xs text-gray-500 mt-1">Tipo: {selectedReporte.usuario.tipo === 'doctor' ? 'Doctor' : 'Paciente'}</p>
                  </div>

                  {/* Reportado Por */}
                  <div className="border-b border-gray-200 pb-4">
                    <p className="text-sm font-semibold text-gray-600 mb-2">REPORTADO POR</p>
                    <p className="font-medium text-gray-900">{selectedReporte.reportadoPor.nombre}</p>
                    <p className="text-sm text-gray-600">{selectedReporte.reportadoPor.email}</p>
                  </div>

                  {/* Acción Actual */}
                  {selectedReporte.accion && (
                    <div className="border-b border-gray-200 pb-4">
                      <p className="text-sm font-semibold text-gray-600 mb-2">ACCIÓN TOMADA</p>
                      <p className="text-gray-900">{selectedReporte.accion}</p>
                    </div>
                  )}

                  {/* Botones de Acción */}
                  {selectedReporte.estado !== 'resuelto' && (
                    <div className="space-y-2">
                      <button
                        onClick={() => actualizarEstado(selectedReporte.id, 'en_revision')}
                        disabled={selectedReporte.estado === 'en_revision'}
                        className="w-full px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 disabled:bg-gray-400 transition font-medium text-sm flex items-center justify-center gap-2"
                      >
                        <Clock className="w-4 h-4" />
                        Marcar en Revisión
                      </button>
                      <button
                        onClick={() => agregarAccion(selectedReporte.id, 'Advertencia enviada al usuario')}
                        className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium text-sm flex items-center justify-center gap-2"
                      >
                        <AlertTriangle className="w-4 h-4" />
                        Advertir Usuario
                      </button>
                      <button
                        onClick={() => agregarAccion(selectedReporte.id, 'Usuario suspendido')}
                        className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-medium text-sm flex items-center justify-center gap-2"
                      >
                        <Trash2 className="w-4 h-4" />
                        Suspender Usuario
                      </button>
                      <button
                        onClick={() => actualizarEstado(selectedReporte.id, 'desestimado')}
                        className="w-full px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition font-medium text-sm flex items-center justify-center gap-2"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Desestimar
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {reportesFiltrados.length === 0 && (
            <div className="text-center py-12 text-gray-600">
              <AlertTriangle className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p>No hay reportes para mostrar</p>
            </div>
          )}
        </div>
      </main>
    </>
  )
}

export default function ModeracionPage() {
  return (
    <ProtectedRoute requiredRole="admin">
      <ModeracionContent />
    </ProtectedRoute>
  )
}
