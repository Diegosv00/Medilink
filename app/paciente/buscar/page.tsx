'use client'

import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

const mockDoctores: any[] = []

export default function BuscarDoctores() {
  const { user, isAuthenticated } = useAuth()
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [especialidadFilter, setEspecialidadFilter] = useState('')
  const [precioMax, setPrecioMax] = useState(999)
  const [filteredDoctores, setFilteredDoctores] = useState(mockDoctores)

  useEffect(() => {
    if (!isAuthenticated || user?.tipo !== 'paciente') {
      router.push('/login')
    }
  }, [isAuthenticated, user, router])

  useEffect(() => {
    let filtered = mockDoctores

    if (search) {
      filtered = filtered.filter(d => 
        d.nombre.toLowerCase().includes(search.toLowerCase())
      )
    }

    if (especialidadFilter) {
      filtered = filtered.filter(d => d.especialidad === especialidadFilter)
    }

    filtered = filtered.filter(d => d.precio <= precioMax)

    setFilteredDoctores(filtered)
  }, [search, especialidadFilter, precioMax])

  const especialidades = ['Cardiología', 'Dermatología', 'Pediatría', 'Psicología', 'Ortopedia', 'General']

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/paciente/dashboard" className="text-3xl font-bold text-blue-600">MediLink</Link>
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
        <h1 className="text-4xl font-bold text-gray-900 mb-8">Buscar Doctores</h1>

        {/* Filtros */}
        <Card className="p-6 mb-8 border-0 shadow-md">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-2">Buscar por Nombre</label>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Dr. Juan..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-2">Especialidad</label>
              <select
                value={especialidadFilter}
                onChange={(e) => setEspecialidadFilter(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Todas</option>
                {especialidades.map(esp => (
                  <option key={esp} value={esp}>{esp}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-2">Precio Máximo</label>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min="0"
                  max="999"
                  value={precioMax}
                  onChange={(e) => setPrecioMax(parseInt(e.target.value))}
                  className="flex-1"
                />
                <span className="text-sm font-semibold text-gray-700 w-12">RD$ {precioMax}</span>
              </div>
            </div>

            <div className="flex items-end">
              <Button
                onClick={() => {
                  setSearch('')
                  setEspecialidadFilter('')
                  setPrecioMax(999)
                }}
                className="w-full bg-gray-500 hover:bg-gray-600 text-white"
              >
                Limpiar Filtros
              </Button>
            </div>
          </div>
        </Card>

        {/* Resultados */}
        <div className="mb-4 text-gray-600">
          Se encontraron <strong>{filteredDoctores.length}</strong> doctores
        </div>

        {filteredDoctores.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredDoctores.map(doctor => (
              <Card key={doctor.id} className="p-6 border-0 shadow-md hover:shadow-lg transition">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900">{doctor.nombre}</h3>
                    <p className="text-blue-600 font-semibold">{doctor.especialidad}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-gray-900">RD$ {doctor.precio}</div>
                    <p className="text-gray-600 text-sm">por consulta</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 mb-4 pb-4 border-b border-gray-200">
                  <div className="flex gap-1">
                    {[...Array(5)].map((_, i) => (
                      <span key={i} className={i < Math.floor(doctor.rating) ? '⭐' : '☆'}>
                        {i < Math.floor(doctor.rating) ? '⭐' : '☆'}
                      </span>
                    ))}
                  </div>
                  <span className="text-gray-600 text-sm">({doctor.reviews} reseñas)</span>
                </div>

                <p className="text-gray-600 text-sm mb-4">📍 {doctor.municipio}</p>

                <Link
                  href={`/doctor/${doctor.id}`}
                  className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 font-semibold text-center block transition"
                >
                  Ver Perfil
                </Link>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center border-0 shadow-md">
            <div className="text-4xl mb-4">🔍</div>
            <p className="text-gray-600 text-lg">No se encontraron doctores con esos criterios</p>
            <button
              onClick={() => {
                setSearch('')
                setEspecialidadFilter('')
                setPrecioMax(999)
              }}
              className="mt-4 text-blue-600 hover:text-blue-700 font-semibold"
            >
              Limpiar filtros
            </button>
          </Card>
        )}
      </main>
    </div>
  )
}
