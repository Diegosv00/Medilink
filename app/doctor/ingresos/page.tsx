'use client'

import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { ArrowLeft, TrendingUp, Download, Clock, CheckCircle, RefreshCw } from 'lucide-react'

interface Cita {
  CitaID: number
  FechaHora: string
  Monto: number
  PacienteNombre: string
  EstadoCita: string
}

interface Resumen {
  ingresoTotal: number
  pendienteTotal: number
  totalCompletadas: number
  totalPendientes: number
  promedioPorCita: number
}

type Periodo = 'hoy' | 'semana' | 'mes' | 'anio'

const PERIODOS: { value: Periodo; label: string }[] = [
  { value: 'hoy',    label: 'Hoy' },
  { value: 'semana', label: 'Esta semana' },
  { value: 'mes',    label: 'Este mes' },
  { value: 'anio',   label: 'Este año' },
]

export default function IngresosDoctorPage() {
  const { user, isAuthenticated } = useAuth()
  const router = useRouter()

  const [periodo, setPeriodo]               = useState<Periodo>('mes')
  const [citasCompletadas, setCitasCompletadas] = useState<Cita[]>([])
  const [citasPendientes,  setCitasPendientes]  = useState<Cita[]>([])
  const [resumen, setResumen]               = useState<Resumen | null>(null)
  const [fechaInicio, setFechaInicio]       = useState('')
  const [fechaFin,    setFechaFin]          = useState('')
  const [loading, setLoading]               = useState(true)
  const [error,   setError]                 = useState<string | null>(null)

  const authFetch = useCallback(async (url: string) => {
    const token = localStorage.getItem('medilink_token')
    return fetch(url, { headers: { Authorization: `Bearer ${token}` } })
  }, [])

  const cargarDatos = useCallback(async (p: Periodo) => {
    setLoading(true)
    setError(null)
    try {
      const res = await authFetch(`/api/doctor/income?periodo=${p}`)
      if (!res.ok) throw new Error('Error al cargar ingresos')
      const data = await res.json()
      const d = data.data
      setCitasCompletadas(d.citasCompletadas || [])
      setCitasPendientes(d.citasPendientes   || [])
      setResumen(d.resumen || null)
      setFechaInicio(d.fechaInicio || '')
      setFechaFin(d.fechaFin || '')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido')
    } finally {
      setLoading(false)
    }
  }, [authFetch])

  useEffect(() => {
    if (!isAuthenticated || user?.tipo !== 'doctor') {
      router.push('/login')
      return
    }
    cargarDatos(periodo)
  }, [isAuthenticated, user, router, periodo, cargarDatos])

  const fmtFecha = (iso: string) =>
    new Date(iso).toLocaleDateString('es-SV', { day: 'numeric', month: 'short', year: 'numeric' })

  const fmtHora = (iso: string) =>
    new Date(iso).toLocaleTimeString('es-SV', { hour: '2-digit', minute: '2-digit' })

  const labelPeriodo = PERIODOS.find(p => p.value === periodo)?.label || ''

  // PDF usando ventana de impresión con estilos bonitos
  const descargarPDF = () => {
    if (!resumen) return
    const todasLasCitas = [
      ...citasCompletadas.map(c => ({ ...c, tipo: 'completada' as const })),
      ...citasPendientes.map(c =>  ({ ...c, tipo: 'pendiente'  as const })),
    ].sort((a, b) => new Date(b.FechaHora).getTime() - new Date(a.FechaHora).getTime())

    const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<title>Reporte de Ingresos — MediLink</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Segoe UI', Arial, sans-serif; color: #1a1a2e; background: #fff; padding: 40px; }
  .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #2563eb; padding-bottom: 20px; margin-bottom: 30px; }
  .logo { font-size: 28px; font-weight: 800; color: #2563eb; letter-spacing: -1px; }
  .meta { text-align: right; font-size: 12px; color: #6b7280; line-height: 1.8; }
  .titulo { font-size: 22px; font-weight: 700; color: #111827; margin-bottom: 4px; }
  .periodo-badge { display: inline-block; background: #eff6ff; color: #2563eb; border: 1px solid #bfdbfe; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; margin-bottom: 24px; }
  .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 32px; }
  .stat { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 16px; }
  .stat-label { font-size: 11px; color: #6b7280; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; }
  .stat-value { font-size: 26px; font-weight: 800; color: #111827; }
  .stat-value.green { color: #059669; }
  .stat-value.yellow { color: #d97706; }
  .stat-sub { font-size: 11px; color: #9ca3af; margin-top: 4px; }
  .seccion { margin-bottom: 28px; }
  .seccion-titulo { font-size: 15px; font-weight: 700; color: #374151; margin-bottom: 12px; padding-bottom: 6px; border-bottom: 1px solid #e5e7eb; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th { background: #1e40af; color: white; padding: 10px 12px; text-align: left; font-weight: 600; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; }
  th:first-child { border-radius: 6px 0 0 6px; }
  th:last-child  { border-radius: 0 6px 6px 0; }
  td { padding: 10px 12px; border-bottom: 1px solid #f3f4f6; }
  tr:last-child td { border-bottom: none; }
  tr:nth-child(even) td { background: #f9fafb; }
  .badge { display: inline-block; padding: 3px 10px; border-radius: 12px; font-size: 11px; font-weight: 600; }
  .badge-green  { background: #dcfce7; color: #15803d; }
  .badge-yellow { background: #fef9c3; color: #a16207; }
  .footer { margin-top: 40px; padding-top: 16px; border-top: 1px solid #e5e7eb; text-align: center; font-size: 11px; color: #9ca3af; }
  .nota { background: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; padding: 12px 16px; font-size: 12px; color: #92400e; margin-top: 20px; }
  @media print { body { padding: 20px; } }
</style>
</head>
<body>
<div class="header">
  <div>
    <div class="logo">MediLink</div>
    <div style="font-size:12px;color:#6b7280;margin-top:4px;">Sistema de Telemedicina</div>
  </div>
  <div class="meta">
    <div style="font-size:14px;font-weight:700;color:#111827;">Reporte de Ingresos</div>
    <div>Doctor: ${user?.nombre || ''}</div>
    <div>Período: ${fechaInicio} al ${fechaFin}</div>
    <div>Generado: ${new Date().toLocaleString('es-SV')}</div>
  </div>
</div>

<h2 class="titulo">Reporte de Ingresos — ${labelPeriodo}</h2>
<div class="periodo-badge">${fechaInicio} — ${fechaFin}</div>

<div class="stats">
  <div class="stat">
    <div class="stat-label">Ingreso generado</div>
    <div class="stat-value green">$${(resumen?.ingresoTotal || 0).toFixed(2)}</div>
    <div class="stat-sub">${resumen?.totalCompletadas || 0} consultas completadas</div>
  </div>
  <div class="stat">
    <div class="stat-label">Pendiente por cobrar</div>
    <div class="stat-value yellow">$${(resumen?.pendienteTotal || 0).toFixed(2)}</div>
    <div class="stat-sub">${resumen?.totalPendientes || 0} citas reservadas</div>
  </div>
  <div class="stat">
    <div class="stat-label">Promedio por consulta</div>
    <div class="stat-value">$${(resumen?.promedioPorCita || 0).toFixed(2)}</div>
    <div class="stat-sub">USD por cita completada</div>
  </div>
</div>

${citasCompletadas.length > 0 ? `
<div class="seccion">
  <div class="seccion-titulo">✅ Consultas Completadas (${citasCompletadas.length})</div>
  <table>
    <thead><tr><th>Fecha</th><th>Hora</th><th>Paciente</th><th>Monto</th><th>Estado</th></tr></thead>
    <tbody>
      ${citasCompletadas.map(c => `
        <tr>
          <td>${fmtFecha(c.FechaHora)}</td>
          <td>${fmtHora(c.FechaHora)}</td>
          <td>${c.PacienteNombre}</td>
          <td><strong>$${Number(c.Monto).toFixed(2)}</strong></td>
          <td><span class="badge badge-green">Completada</span></td>
        </tr>`).join('')}
    </tbody>
  </table>
</div>` : ''}

${citasPendientes.length > 0 ? `
<div class="seccion">
  <div class="seccion-titulo">⏳ Citas Reservadas — Pendientes por Cobrar (${citasPendientes.length})</div>
  <table>
    <thead><tr><th>Fecha</th><th>Hora</th><th>Paciente</th><th>Monto Est.</th><th>Estado</th></tr></thead>
    <tbody>
      ${citasPendientes.map(c => `
        <tr>
          <td>${fmtFecha(c.FechaHora)}</td>
          <td>${fmtHora(c.FechaHora)}</td>
          <td>${c.PacienteNombre}</td>
          <td>$${Number(c.Monto).toFixed(2)}</td>
          <td><span class="badge badge-yellow">Pendiente</span></td>
        </tr>`).join('')}
    </tbody>
  </table>
  <div class="nota">
    <strong>Nota:</strong> Las citas pendientes son aquellas reservadas donde el paciente aún no se ha presentado.
    El monto se registrará como ingreso una vez confirmada la consulta.
  </div>
</div>` : ''}

<div class="footer">
  MediLink — Reporte generado automáticamente el ${new Date().toLocaleString('es-SV')} •
  Este documento es de uso interno del profesional médico
</div>
</body></html>`

    const ventana = window.open('', '_blank', 'width=900,height=700')
    if (!ventana) return
    ventana.document.write(html)
    ventana.document.close()
    ventana.onload = () => { ventana.print() }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/doctor/dashboard" className="text-3xl font-bold text-blue-600">MediLink</Link>
          <Link href="/doctor/dashboard" className="flex items-center gap-2 text-gray-700 hover:text-gray-900 font-medium">
            <ArrowLeft className="w-5 h-5" /> Volver
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12">
        {/* Título + acciones */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold text-gray-900">Reportes de Ingresos</h1>
          <div className="flex gap-3">
            <button onClick={() => cargarDatos(periodo)}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition">
              <RefreshCw className="w-4 h-4" /> Actualizar
            </button>
            <button onClick={descargarPDF} disabled={loading || !resumen}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50">
              <Download className="w-4 h-4" /> Descargar PDF
            </button>
          </div>
        </div>

        {/* Filtros de período */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 mb-8 flex gap-2 flex-wrap">
          {PERIODOS.map(p => (
            <button key={p.value} onClick={() => setPeriodo(p.value)}
              className={`px-5 py-2 rounded-lg font-medium transition text-sm ${
                periodo === p.value
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}>
              {p.label}
            </button>
          ))}
          {fechaInicio && (
            <span className="ml-auto text-xs text-gray-500 self-center">
              {fechaInicio} — {fechaFin}
            </span>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 rounded-xl p-4 mb-8">
            {error}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="text-center py-20 text-gray-500">Cargando datos...</div>
        )}

        {!loading && (
          <>
            {/* Stats */}
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-medium">Ingreso Generado</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">
                      ${(resumen?.ingresoTotal || 0).toFixed(2)}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">{resumen?.totalCompletadas || 0} consultas completadas</p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-green-600" />
                </div>
              </div>

              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-medium">Pendiente por Cobrar</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">
                      ${(resumen?.pendienteTotal || 0).toFixed(2)}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">{resumen?.totalPendientes || 0} citas reservadas</p>
                  </div>
                  <Clock className="w-8 h-8 text-yellow-500" />
                </div>
              </div>

              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-medium">Promedio por Consulta</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">
                      ${(resumen?.promedioPorCita || 0).toFixed(2)}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">USD por cita completada</p>
                  </div>
                  <CheckCircle className="w-8 h-8 text-blue-600" />
                </div>
              </div>
            </div>

            {/* Tabla completadas */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-6 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200 flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <h2 className="font-bold text-gray-900">Consultas Completadas</h2>
                <span className="ml-auto text-sm text-gray-500">{citasCompletadas.length} registros</span>
              </div>
              {citasCompletadas.length > 0 ? (
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Fecha</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Paciente</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Monto</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {citasCompletadas.map(c => (
                      <tr key={c.CitaID} className="hover:bg-gray-50 transition">
                        <td className="px-6 py-4 text-sm text-gray-700">{fmtFecha(c.FechaHora)}</td>
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">{c.PacienteNombre}</td>
                        <td className="px-6 py-4 text-sm font-bold text-gray-900">${Number(c.Monto).toFixed(2)}</td>
                        <td className="px-6 py-4">
                          <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
                            Completada
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="text-center py-10 text-gray-500 text-sm">
                  No hay consultas completadas en este período
                </div>
              )}
            </div>

            {/* Tabla pendientes */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-8 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200 flex items-center gap-2">
                <Clock className="w-5 h-5 text-yellow-500" />
                <h2 className="font-bold text-gray-900">Citas Reservadas — Pendientes por Cobrar</h2>
                <span className="ml-auto text-sm text-gray-500">{citasPendientes.length} registros</span>
              </div>
              {citasPendientes.length > 0 ? (
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Fecha</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Paciente</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Monto Est.</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {citasPendientes.map(c => (
                      <tr key={c.CitaID} className="hover:bg-gray-50 transition">
                        <td className="px-6 py-4 text-sm text-gray-700">{fmtFecha(c.FechaHora)}</td>
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">{c.PacienteNombre}</td>
                        <td className="px-6 py-4 text-sm font-bold text-gray-900">${Number(c.Monto).toFixed(2)}</td>
                        <td className="px-6 py-4">
                          <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-semibold">
                            Pendiente
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="text-center py-10 text-gray-500 text-sm">
                  No hay citas pendientes en este período
                </div>
              )}
              {citasPendientes.length > 0 && (
                <div className="px-6 py-4 bg-yellow-50 border-t border-yellow-100 text-sm text-yellow-800">
                  <strong>Nota:</strong> Estas citas están reservadas pero el paciente aún no se ha presentado.
                  El ingreso se registrará al confirmar la consulta.
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  )
}
