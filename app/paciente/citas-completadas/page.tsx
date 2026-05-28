'use client'

import { useState } from 'react'
import { Navbar } from '@/components/Navbar'
import { CheckCircle, MessageCircle, Star, Calendar, Clock, DollarSign } from 'lucide-react'
import Link from 'next/link'

export default function CitasCompletadasPage() {
  const [filtroEspecialidad, setFiltroEspecialidad] = useState('Todas')

  const citasCompletadas: any[] = []

  const especialidades = ['Todas', ...new Set(citasCompletadas.map(c => c.especialidad))]

  const citasFiltradas = filtroEspecialidad === 'Todas'
    ? citasCompletadas
    : citasCompletadas.filter(c => c.especialidad === filtroEspecialidad)

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gray-50 py-12 px-4">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="mb-12">
            <Link href="/paciente/dashboard" className="text-blue-600 hover:text-blue-700 mb-4 font-medium inline-block">
              ← Volver al Dashboard
            </Link>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Consultas Completadas</h1>
            <p className="text-gray-600">Revisa tus consultas anteriores y califica a tus doctores</p>
          </div>

          {/* Filters */}
          <div className="mb-8">
            <label className="block text-sm font-semibold text-gray-800 mb-3">
              Filtrar por especialidad
            </label>
            <div className="flex flex-wrap gap-2">
              {especialidades.map(esp => (
                <button
                  key={esp}
                  onClick={() => setFiltroEspecialidad(esp)}
                  className={`px-4 py-2 rounded-full transition text-sm font-medium ${
                    filtroEspecialidad === esp
                      ? 'bg-blue-600 text-white'
                      : 'bg-white border border-gray-300 text-gray-700 hover:border-blue-300'
                  }`}
                >
                  {esp}
                </button>
              ))}
            </div>
          </div>

          {/* Empty State */}
          {citasFiltradas.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-10 h-10 text-gray-400" />
              </div>
              <p className="text-gray-600 mb-4">No tienes consultas completadas con esta especialidad</p>
            </div>
          ) : (
            <div className="space-y-4">
              {citasFiltradas.map(cita => (
                <div
                  key={cita.id}
                  className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition"
                >
                  <div className="p-6">
                    <div className="grid md:grid-cols-4 gap-6">
                      {/* Doctor Info */}
                      <div className="md:col-span-2">
                        <div className="flex items-start gap-4">
                          <div className="text-4xl">{cita.imagen}</div>
                          <div className="flex-1">
                            <h3 className="text-lg font-bold text-gray-900">{cita.doctorNombre}</h3>
                            <p className="text-sm text-gray-600 mb-3">{cita.especialidad}</p>

                            {cita.calificada && (
                              <div className="flex items-center gap-2 mb-2">
                                <div className="flex">
                                  {[...Array(5)].map((_, i) => (
                                    <Star
                                      key={i}
                                      className={`w-4 h-4 ${
                                        i < cita.calificacion
                                          ? 'fill-yellow-400 text-yellow-400'
                                          : 'text-gray-300'
                                      }`}
                                    />
                                  ))}
                                </div>
                                <span className="text-sm font-semibold text-gray-700">{cita.calificacion}.0</span>
                              </div>
                            )}

                            {cita.calificada && cita.comentario && (
                              <p className="text-sm text-gray-600 italic">
                                "{cita.comentario}"
                              </p>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Details */}
                      <div className="md:col-span-2 space-y-3">
                        <div>
                          <p className="text-xs text-gray-600 mb-1">Fecha y Hora</p>
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-gray-400" />
                            <span className="text-sm font-medium text-gray-900">{cita.fecha}</span>
                          </div>
                          <div className="flex items-center gap-2 mt-1 ml-6">
                            <Clock className="w-4 h-4 text-gray-400" />
                            <span className="text-sm text-gray-600">{cita.hora} ({cita.duracion})</span>
                          </div>
                        </div>

                        <div>
                          <p className="text-xs text-gray-600 mb-1">Costo</p>
                          <div className="flex items-center gap-1">
                            <DollarSign className="w-4 h-4 text-green-600" />
                            <span className="font-bold text-gray-900">{cita.precio}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Action Button */}
                    {!cita.calificada && (
                      <div className="mt-6 pt-6 border-t border-gray-200">
                        <Link
                          href={`/paciente/calificar/${cita.id}`}
                          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium text-sm"
                        >
                          <MessageCircle className="w-4 h-4" />
                          Calificar Consulta
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

    </>
  )
}
