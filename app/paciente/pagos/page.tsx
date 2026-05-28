'use client'

import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Card } from '@/components/ui/card'

export default function MisPagos() {
  const { user, isAuthenticated } = useAuth()
  const router = useRouter()
  const [pagos, setPagos] = useState<any[]>([])

  useEffect(() => {
    if (!isAuthenticated || user?.tipo !== 'paciente') {
      router.push('/login')
    } else {
      const citasGuardadas = JSON.parse(localStorage.getItem('medilink_citas') || '[]')
      const misCitas = citasGuardadas.filter((c: any) => c.pacienteId === user.id && c.estado === 'confirmada')
      setPagos(misCitas)
    }
  }, [isAuthenticated, user, router])

  return (
    <div className="min-h-screen bg-gray-50">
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
        <h1 className="text-4xl font-bold text-gray-900 mb-8">Mis Pagos</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          <Card className="p-6 border-0 shadow-md">
            <p className="text-gray-600 text-sm mb-2">Total Gastado</p>
            <p className="text-3xl font-bold text-blue-600">RD$ {pagos.reduce((t, p) => t + p.precio, 0)}</p>
          </Card>

          <Card className="p-6 border-0 shadow-md">
            <p className="text-gray-600 text-sm mb-2">Consultas Pagadas</p>
            <p className="text-3xl font-bold text-green-600">{pagos.length}</p>
          </Card>

          <Card className="p-6 border-0 shadow-md">
            <p className="text-gray-600 text-sm mb-2">Pago Promedio</p>
            <p className="text-3xl font-bold text-orange-600">RD$ {pagos.length > 0 ? Math.round(pagos.reduce((t, p) => t + p.precio, 0) / pagos.length) : 0}</p>
          </Card>
        </div>

        <h2 className="text-2xl font-bold text-gray-900 mb-6">Historial de Pagos</h2>

        {pagos.length > 0 ? (
          <div className="space-y-4">
            {pagos.map((pago: any) => (
              <Card key={pago.id} className="p-6 border-0 shadow-md">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-gray-900 mb-1">{pago.doctor}</h3>
                    <p className="text-gray-600 text-sm">{new Date(pago.fecha).toLocaleDateString('es-DO')} a las {pago.hora}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-gray-900">RD$ {pago.precio}</p>
                    <p className="text-green-600 text-sm font-semibold">Pagado</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center border-0 shadow-md">
            <div className="text-4xl mb-4">💳</div>
            <p className="text-gray-600">No tienes pagos registrados</p>
          </Card>
        )}

        <Link href="/paciente/dashboard" className="mt-8 text-blue-600 hover:text-blue-700 font-semibold">
          ← Volver al Dashboard
        </Link>
      </main>
    </div>
  )
}
