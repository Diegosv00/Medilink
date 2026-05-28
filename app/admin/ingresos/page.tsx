'use client'

import { useAuth } from '@/context/AuthContext'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Navbar } from '@/components/Navbar'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { ArrowLeft, DollarSign, TrendingUp, Users, MapPin, Calendar, Download, ChevronLeft, ChevronRight } from 'lucide-react'

interface Transaccion {
  id: string
  doctor: {
    nombre: string
    id: string
    departamento: string
  }
  paciente: {
    nombre: string
    id: string
  }
  fecha: string
  monto: number
  estado: 'completada' | 'pendiente'
}

function AdminIngresosContent() {
  const { user } = useAuth()
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [filtroDepartamento, setFiltroDepartamento] = useState('todos')
  const [transacciones, setTransacciones] = useState<Transaccion[]>([])

  const departamentos = ['San Salvador', 'Santa Tecla', 'Cuscatlán', 'La Libertad', 'Chalatenango']

  // Obtener días del mes actual
  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
  }

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay()
  }

  // Cambiar mes
  const changeMonth = (offset: number) => {
    const newDate = new Date(selectedDate)
    newDate.setMonth(newDate.getMonth() + offset)
    setSelectedDate(newDate)
  }

  // Filtrar transacciones
  const transaccionesFiltradas = transacciones.filter(t => {
    const fecha = new Date(t.fecha)
    const mesCoincide = fecha.getMonth() === selectedDate.getMonth() && 
                       fecha.getFullYear() === selectedDate.getFullYear()
    const departamentoCoincide = filtroDepartamento === 'todos' || t.doctor.departamento === filtroDepartamento
    return mesCoincide && departamentoCoincide && t.estado === 'completada'
  })

  const ingresoTotal = transaccionesFiltradas.reduce((sum, t) => sum + t.monto, 0)
  const doctoresTop = [...new Set(transaccionesFiltradas.map(t => t.doctor.nombre))].slice(0, 10)
  
  // Agrupar por departamento
  const ingresosPorDepartamento: { [key: string]: number } = {}
  transaccionesFiltradas.forEach(t => {
    ingresosPorDepartamento[t.doctor.departamento] = (ingresosPorDepartamento[t.doctor.departamento] || 0) + t.monto
  })

  // Top 5 doctores por ingresos
  const doctoresIngresos: { nombre: string; ingresos: number }[] = []
  transaccionesFiltradas.forEach(t => {
    const doc = doctoresIngresos.find(d => d.nombre === t.doctor.nombre)
    if (doc) {
      doc.ingresos += t.monto
    } else {
      doctoresIngresos.push({ nombre: t.doctor.nombre, ingresos: t.monto })
    }
  })
  doctoresIngresos.sort((a, b) => b.ingresos - a.ingresos)

  const descargarPDF = () => {
    const contenido = `
REPORTE DE INGRESOS ADMINISTRATIVO - MediLink
Período: ${selectedDate.toLocaleString('es-SV', { month: 'long', year: 'numeric' })}
Departamento: ${filtroDepartamento === 'todos' ? 'Todos' : filtroDepartamento}
Fecha de Generación: ${new Date().toLocaleString('es-SV')}

RESUMEN FINANCIERO
─────────────────────────────────
Ingreso Total: $${ingresoTotal.toFixed(2)} USD
Número de Transacciones: ${transaccionesFiltradas.length}
Promedio por Transacción: $${(ingresoTotal / transaccionesFiltradas.length).toFixed(2)} USD

INGRESOS POR DEPARTAMENTO
─────────────────────────────────
${Object.entries(ingresosPorDepartamento)
  .sort((a, b) => b[1] - a[1])
  .map(([dept, monto]) => `${dept}: $${monto.toFixed(2)} USD`)
  .join('\n')}

TOP 10 DOCTORES POR INGRESOS
─────────────────────────────────
${doctoresIngresos
  .slice(0, 10)
  .map((doc, i) => `${i + 1}. ${doc.nombre}: $${doc.ingresos.toFixed(2)} USD`)
  .join('\n')}

DETALLES DE TRANSACCIONES
─────────────────────────────────
${transaccionesFiltradas.map(t => 
  `Fecha: ${t.fecha} | Doctor: ${t.doctor.nombre} | Paciente: ${t.paciente.nombre} | Monto: $${t.monto.toFixed(2)} USD`
).join('\n')}

─────────────────────────────────
Generado por MediLink - Panel Administrativo
    `

    const element = document.createElement('a')
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(contenido))
    element.setAttribute('download', `ingresos-admin-${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}.pdf`)
    element.style.display = 'none'
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  if (!user) return null

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 py-12">
          {/* Header */}
          <div className="mb-8 flex items-center justify-between">
            <Link href="/admin/dashboard" className="flex items-center gap-2 text-gray-700 hover:text-gray-900">
              <ArrowLeft className="w-5 h-5" />
              Volver
            </Link>
            <button onClick={descargarPDF} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
              <Download className="w-4 h-4" />
              Descargar PDF
            </button>
          </div>

          <div className="mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Dashboard de Ingresos (Admin)</h1>
            <p className="text-gray-600">Análisis completo de ingresos por departamento y doctores</p>
          </div>

          {/* Filtros */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1">
                <label className="block text-sm font-semibold text-gray-800 mb-2">Departamento</label>
                <select
                  value={filtroDepartamento}
                  onChange={(e) => setFiltroDepartamento(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="todos">Todos los Departamentos</option>
                  {departamentos.map(dept => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Calendario */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-900">
                {selectedDate.toLocaleString('es-SV', { month: 'long', year: 'numeric' })}
              </h3>
              <div className="flex gap-2">
                <button onClick={() => changeMonth(-1)} className="p-2 hover:bg-gray-100 rounded-lg transition">
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button onClick={() => changeMonth(1)} className="p-2 hover:bg-gray-100 rounded-lg transition">
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-2">
              {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map(day => (
                <div key={day} className="text-center font-semibold text-gray-600 text-sm py-2">
                  {day}
                </div>
              ))}
              {Array.from({ length: getFirstDayOfMonth(selectedDate) }).map((_, i) => (
                <div key={`empty-${i}`} className="aspect-square"></div>
              ))}
              {Array.from({ length: getDaysInMonth(selectedDate) }).map((_, i) => {
                const day = i + 1
                const currentDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), day)
                const hasTransactions = transacciones.some(t => 
                  new Date(t.fecha).toDateString() === currentDate.toDateString()
                )

                return (
                  <div
                    key={day}
                    className={`aspect-square flex items-center justify-center rounded-lg text-sm font-medium transition ${
                      hasTransactions
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-900 hover:bg-gray-100'
                    }`}
                  >
                    {day}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Estadísticas */}
          <div className="grid md:grid-cols-4 gap-6 mb-12">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">Ingreso Total</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">${ingresoTotal.toFixed(2)}</p>
                  <p className="text-xs text-gray-600 mt-1">USD</p>
                </div>
                <DollarSign className="w-8 h-8 text-green-600" />
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">Transacciones</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{transaccionesFiltradas.length}</p>
                </div>
                <TrendingUp className="w-8 h-8 text-blue-600" />
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">Promedio</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">${(ingresoTotal / (transaccionesFiltradas.length || 1)).toFixed(2)}</p>
                  <p className="text-xs text-gray-600 mt-1">USD por transacción</p>
                </div>
                <Calendar className="w-8 h-8 text-orange-600" />
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">Doctores Activos</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{doctoresTop.length}</p>
                </div>
                <Users className="w-8 h-8 text-purple-600" />
              </div>
            </div>
          </div>

          {/* Ingresos por Departamento */}
          <div className="grid lg:grid-cols-2 gap-6 mb-12">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
              <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Ingresos por Departamento
              </h3>
              <div className="space-y-4">
                {Object.entries(ingresosPorDepartamento)
                  .sort((a, b) => b[1] - a[1])
                  .map(([dept, monto]) => (
                    <div key={dept} className="flex items-center justify-between pb-4 border-b border-gray-200 last:border-0">
                      <span className="text-gray-900 font-medium">{dept}</span>
                      <span className="font-bold text-green-600">${monto.toFixed(2)}</span>
                    </div>
                  ))
                }
              </div>
            </div>

            {/* Top 10 Doctores */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
              <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Top 10 Doctores
              </h3>
              <div className="space-y-4">
                {doctoresIngresos.slice(0, 10).map((doc, idx) => (
                  <div key={idx} className="flex items-center justify-between pb-4 border-b border-gray-200 last:border-0">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-blue-600 bg-blue-100 px-2 py-1 rounded">#{idx + 1}</span>
                      <span className="text-gray-900 font-medium">{doc.nombre}</span>
                    </div>
                    <span className="font-bold text-green-600">${doc.ingresos.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Tabla de Transacciones */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-xl font-bold text-gray-900">Transacciones Detalladas</h3>
            </div>
            {transaccionesFiltradas.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Fecha</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Doctor</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Departamento</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Paciente</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Monto USD</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transaccionesFiltradas.map(t => (
                      <tr key={t.id} className="border-b border-gray-200 hover:bg-gray-50 transition">
                        <td className="px-6 py-4 text-sm text-gray-900">{t.fecha}</td>
                        <td className="px-6 py-4 text-sm text-gray-900 font-medium">{t.doctor.nombre}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{t.doctor.departamento}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{t.paciente.nombre}</td>
                        <td className="px-6 py-4 text-sm font-semibold text-gray-900">${t.monto.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12 text-gray-600">
                <p>No hay transacciones en este período</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  )
}

export default function AdminIngresosPage() {
  return (
    <ProtectedRoute requiredRole="admin">
      <AdminIngresosContent />
    </ProtectedRoute>
  )
}
