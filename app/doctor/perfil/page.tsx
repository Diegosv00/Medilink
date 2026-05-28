'use client'

import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowLeft, LogOut } from 'lucide-react'

export default function PerfilDoctor() {
  const { user, isAuthenticated } = useAuth()
  const router = useRouter()
  const [editando, setEditando] = useState(false)
  const [showLogoutModal, setShowLogoutModal] = useState(false)
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    especialidad: '',
    precioConsulta: 0,
    licencia: '',
  })

  useEffect(() => {
    if (!isAuthenticated || user?.tipo !== 'doctor') {
      router.push('/login')
    } else {
      setFormData({
        nombre: user.nombre || '',
        email: user.email || '',
        especialidad: user.especialidad || '',
        precioConsulta: user.precioConsulta || 0,
        licencia: user.licencia || '',
      })
    }
  }, [isAuthenticated, user, router])

  const handleGuardar = () => {
    const usuarioActualizado = {
      ...user,
      ...formData,
    }
    localStorage.setItem('medilink_user', JSON.stringify(usuarioActualizado))
    setEditando(false)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/doctor/dashboard" className="text-3xl font-bold text-blue-600">MediLink</Link>
          <button
            onClick={() => setShowLogoutModal(true)}
            className="flex items-center gap-2 text-gray-700 hover:text-gray-900 font-medium transition"
          >
            <ArrowLeft className="w-5 h-5" />
            Volver
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-8">Mi Perfil Profesional</h1>

        <Card className="p-8 border-0 shadow-md mb-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-gray-900">Información Profesional</h2>
            <Button
              onClick={() => setEditando(!editando)}
              className={`${editando ? 'bg-gray-600 hover:bg-gray-700' : 'bg-blue-600 hover:bg-blue-700'} text-white`}
            >
              {editando ? 'Cancelar' : 'Editar'}
            </Button>
          </div>

          {editando ? (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-2">Nombre</label>
                <input
                  type="text"
                  value={formData.nombre}
                  onChange={(e) => setFormData({...formData, nombre: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-2">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  disabled
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-2">Licencia Médica</label>
                <input
                  type="text"
                  value={formData.licencia}
                  disabled
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-2">Especialidad</label>
                  <input
                    type="text"
                    value={formData.especialidad}
                    disabled
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-2">Precio Consulta (RD$)</label>
                  <input
                    type="number"
                    value={formData.precioConsulta}
                    onChange={(e) => setFormData({...formData, precioConsulta: parseFloat(e.target.value)})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>

              <Button
                onClick={handleGuardar}
                className="w-full bg-green-600 hover:bg-green-700 text-white py-3 font-semibold"
              >
                Guardar Cambios
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex justify-between pb-4 border-b border-gray-200">
                <span className="text-gray-600">Nombre:</span>
                <span className="font-bold text-gray-900">{formData.nombre}</span>
              </div>
              <div className="flex justify-between pb-4 border-b border-gray-200">
                <span className="text-gray-600">Email:</span>
                <span className="font-bold text-gray-900">{formData.email}</span>
              </div>
              <div className="flex justify-between pb-4 border-b border-gray-200">
                <span className="text-gray-600">Especialidad:</span>
                <span className="font-bold text-gray-900">{formData.especialidad}</span>
              </div>
              <div className="flex justify-between pb-4 border-b border-gray-200">
                <span className="text-gray-600">Licencia Médica:</span>
                <span className="font-bold text-gray-900">{formData.licencia}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Precio Consulta:</span>
                <span className="font-bold text-gray-900">RD$ {formData.precioConsulta}</span>
              </div>
            </div>
          )}
        </Card>

        <Link href="/doctor/dashboard" className="text-blue-600 hover:text-blue-700 font-semibold">
          ← Volver al Dashboard
        </Link>
      </main>

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-sm shadow-xl">
            <div className="p-8">
              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-red-100 mx-auto mb-4">
                <LogOut className="w-6 h-6 text-red-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 text-center mb-2">Cerrar Sesión</h2>
              <p className="text-gray-600 text-center mb-6">¿Estás seguro de que deseas cerrar sesión? Tendrás que volver a iniciar sesión para acceder a tu cuenta.</p>
              <div className="flex gap-4">
                <button
                  onClick={() => setShowLogoutModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-200 text-gray-900 hover:bg-gray-300 rounded-lg font-medium transition"
                >
                  Cancelar
                </button>
                <button
                  onClick={() => {
                    localStorage.removeItem('medilink_user')
                    router.push('/')
                  }}
                  className="flex-1 px-4 py-2 bg-red-600 text-white hover:bg-red-700 rounded-lg font-medium transition"
                >
                  Cerrar Sesión
                </button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
