'use client'

import { useAuth } from '@/context/AuthContext'
import { useRouter, useParams } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

type Doctor = {
  DoctorID: number
  Nombre: string
  Apellido: string
  EspecialidadNombre: string
  ConsultaFija: number
}

type AvailableSlot = {
  Fecha: string
  Hora: string
}

export default function AgendarCita() {
  const { user, isAuthenticated } = useAuth()
  const router = useRouter()
  const params = useParams()

  const rawDoctorId = params?.doctorId
  const doctorId = Array.isArray(rawDoctorId) ? rawDoctorId[0] : rawDoctorId

  const [doctor, setDoctor] = useState<Doctor | null>(null)
  const [horariosDisponibles, setHorariosDisponibles] = useState<AvailableSlot[]>([])
  const [paso, setPaso] = useState(1)
  const [fecha, setFecha] = useState('')
  const [hora, setHora] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadingDoctor, setLoadingDoctor] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isAuthenticated || user?.tipo !== 'paciente') {
      router.push('/login')
    }
  }, [isAuthenticated, user, router])

  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        if (!doctorId) {
          setError('Doctor no válido')
          setLoadingDoctor(false)
          return
        }
        const res = await fetch(`/api/doctors/${doctorId}`, { method: 'GET', cache: 'no-store' })
        const data = await res.json()
        if (!res.ok) throw new Error(data?.message || 'No se pudo cargar el doctor')
        setDoctor(data?.data?.doctor ?? null)
        setHorariosDisponibles(Array.isArray(data?.data?.availableSlots) ? data.data.availableSlots : [])
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error desconocido')
      } finally {
        setLoadingDoctor(false)
      }
    }
    fetchDoctor()
  }, [doctorId])

  const horariosFiltrados = useMemo(() => {
    if (!fecha) return []
    return horariosDisponibles.filter(slot => slot.Fecha === fecha)
  }, [horariosDisponibles, fecha])

  const fechasDisponibles = useMemo(() => {
    const unicas = new Map<string, string>()
    horariosDisponibles.forEach(slot => { if (!unicas.has(slot.Fecha)) unicas.set(slot.Fecha, slot.Fecha) })
    return Array.from(unicas.values())
  }, [horariosDisponibles])

  const formatFechaLarga = (fechaTexto: string) =>
    new Date(`${fechaTexto}T00:00:00`).toLocaleDateString('es-SV', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    })

  const validarPaso1 = (): boolean => {
    if (!fecha || !hora) { setError('Por favor selecciona una fecha y una hora disponible'); return false }
    return true
  }

  // ✅ CORREGIDO: envía la fecha y hora en formato local "YYYY-MM-DD HH:MM:SS"
  const handleConfirmar = async () => {
    if (!doctor) return
    setLoading(true)
    setError('')
    try {
      const token = localStorage.getItem('medilink_token')
      const fechaHoraStr = `${fecha} ${hora}:00` // ej: "2026-05-31 09:00:00"
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          doctorId: doctor.DoctorID,
          fechaHora: fechaHoraStr,
          motivo: `Consulta con ${doctor.Nombre} ${doctor.Apellido}`,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.message || 'Error al confirmar la cita')
      router.push('/paciente/citas?success=1')
    } catch (err: any) {
      setError(err.message || 'Error al confirmar la cita')
    } finally {
      setLoading(false)
    }
  }

  if (loadingDoctor) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <p className="text-gray-600">Cargando información del doctor...</p>
    </div>
  )

  if (!doctor) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Doctor no encontrado</h1>
        <p className="text-gray-600 mb-6">{error || 'No se pudo cargar la información del doctor.'}</p>
        <Link href="/doctores" className="text-blue-600 hover:text-blue-700 font-semibold">Volver al directorio</Link>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/paciente/dashboard" className="text-3xl font-bold text-blue-600">MediLink</Link>
          <button onClick={() => router.push(`/doctor/${doctor.DoctorID}`)} className="text-blue-600 hover:text-blue-700 font-medium">Volver</button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Agendar Cita</h1>
        <p className="text-gray-600 mb-2">{doctor.Nombre} {doctor.Apellido} — {doctor.EspecialidadNombre}</p>
        <p className="text-gray-600 mb-8">Paso {paso} de 3</p>

        <div className="flex gap-4 mb-12">
          {[1, 2, 3].map(p => (
            <div key={p} className="flex items-center gap-3 flex-1">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${p === paso ? 'bg-blue-600 text-white' : p < paso ? 'bg-green-600 text-white' : 'bg-gray-300 text-gray-600'}`}>
                {p < paso ? '✓' : p}
              </div>
              <div className="text-sm font-medium text-gray-700">
                {p === 1 && 'Fecha y Hora'}{p === 2 && 'Pago'}{p === 3 && 'Resumen'}
              </div>
            </div>
          ))}
        </div>

        {error && <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">{error}</div>}

        {paso === 1 && (
          <Card className="p-8 border-0 shadow-md mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Selecciona Fecha y Hora</h2>
            {fechasDisponibles.length === 0 ? (
              <p className="text-gray-600">Este doctor no tiene horarios disponibles por el momento.</p>
            ) : (
              <>
                <div className="mb-6">
                  <label className="block text-sm font-semibold text-gray-800 mb-2">Fecha</label>
                  <select value={fecha} onChange={e => { setFecha(e.target.value); setHora('') }}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option value="">Seleccionar fecha...</option>
                    {fechasDisponibles.map(f => <option key={f} value={f}>{formatFechaLarga(f)}</option>)}
                  </select>
                </div>
                <div className="mb-8">
                  <label className="block text-sm font-semibold text-gray-800 mb-2">Hora</label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {horariosFiltrados.length > 0 ? horariosFiltrados.map((slot, i) => (
                      <button key={i} type="button" onClick={() => setHora(slot.Hora)}
                        className={`px-4 py-3 rounded-lg border font-medium transition ${hora === slot.Hora ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300 hover:border-blue-400'}`}>
                        {slot.Hora}
                      </button>
                    )) : (
                      <p className="text-gray-600 col-span-full">
                        {fecha ? 'No hay horas disponibles para esta fecha.' : 'Selecciona una fecha primero.'}
                      </p>
                    )}
                  </div>
                </div>
              </>
            )}
            {fecha && hora && (
              <Card className="p-4 bg-blue-50 border border-blue-200 mb-6">
                <p className="text-sm text-gray-600">Cita seleccionada:</p>
                <p className="text-lg font-bold text-gray-900">{formatFechaLarga(fecha)} a las {hora}</p>
              </Card>
            )}
            <Button onClick={() => { setError(''); if (validarPaso1()) setPaso(2) }}
              disabled={fechasDisponibles.length === 0}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white py-3 font-semibold">
              Siguiente
            </Button>
          </Card>
        )}

        {paso === 2 && (
          <Card className="p-8 border-0 shadow-md mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Método de Pago</h2>
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-6">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white text-2xl">💵</div>
                <div>
                  <h3 className="font-bold text-gray-900 text-lg">Pago Presencial</h3>
                  <p className="text-gray-600 text-sm">El pago se realiza directamente en la consulta</p>
                </div>
              </div>
              <div className="bg-white rounded-lg p-4 border border-blue-100">
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Total a pagar:</span>
                  <span className="text-2xl font-bold text-blue-600">${doctor.ConsultaFija}</span>
                </div>
                <p className="text-xs text-gray-500 mt-2">Lleva el monto exacto el día de tu cita. Se acepta efectivo únicamente.</p>
              </div>
            </div>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-8">
              <p className="text-sm text-yellow-800">
                <strong>Importante:</strong> Si no te presentas sin cancelar con al menos 24 horas de anticipación, podrías recibir una penalización en tu cuenta.
              </p>
            </div>
            <div className="flex gap-4">
              <Button onClick={() => setPaso(1)} className="flex-1 bg-gray-400 hover:bg-gray-500 text-white py-3 font-semibold">Atrás</Button>
              <Button onClick={() => setPaso(3)} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 font-semibold">Continuar</Button>
            </div>
          </Card>
        )}

        {paso === 3 && (
          <Card className="p-8 border-0 shadow-md mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-8">Resumen de la Cita</h2>
            <div className="space-y-6 mb-8">
              <div className="p-6 bg-blue-50 border border-blue-200 rounded-lg">
                <h3 className="text-lg font-bold text-gray-900 mb-4">{doctor.Nombre} {doctor.Apellido}</h3>
                <div className="space-y-2 text-gray-700">
                  <p><strong>Especialidad:</strong> {doctor.EspecialidadNombre}</p>
                  <p><strong>Fecha:</strong> {formatFechaLarga(fecha)}</p>
                  <p><strong>Hora:</strong> {hora}</p>
                </div>
              </div>
              <div className="p-6 bg-gray-100 rounded-lg">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-gray-700">Tarifa de consulta:</span>
                  <span className="font-bold text-gray-900">${doctor.ConsultaFija}</span>
                </div>
                <div className="border-t border-gray-300 pt-4 flex justify-between items-center text-xl">
                  <span className="font-bold text-gray-900">Total:</span>
                  <span className="font-bold text-blue-600">${doctor.ConsultaFija}</span>
                </div>
              </div>
              <div className="p-6 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3">
                <span className="text-2xl">💵</span>
                <div>
                  <p className="font-semibold text-gray-900">Pago presencial</p>
                  <p className="text-sm text-gray-600">Paga en efectivo el día de tu cita</p>
                </div>
              </div>
            </div>
            <div className="p-4 bg-blue-100 rounded-lg mb-8">
              <p className="text-sm text-gray-700">Al confirmar, aceptas nuestros términos de servicio y política de privacidad.</p>
            </div>
            <div className="flex gap-4">
              <Button onClick={() => setPaso(2)} className="flex-1 bg-gray-400 hover:bg-gray-500 text-white py-3 font-semibold">Atrás</Button>
              <Button onClick={handleConfirmar} disabled={loading}
                className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white py-3 font-semibold">
                {loading ? 'Procesando...' : 'Confirmar Cita'}
              </Button>
            </div>
          </Card>
        )}
      </main>
    </div>
  )
}