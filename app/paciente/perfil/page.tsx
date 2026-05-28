'use client'

import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowLeft, LogOut } from 'lucide-react'

export default function PerfilPaciente() {
  const { user, isAuthenticated } = useAuth()
  const router = useRouter()
  const [editando, setEditando] = useState(false)
  const [showLogoutModal, setShowLogoutModal] = useState(false)
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    telefono: '',
    genero: '',
    municipio: '',
    fechaNacimiento: '',
  })

  useEffect(() => {
    if (!isAuthenticated || user?.tipo !== 'paciente') {
      router.push('/login')
    } else {
      setFormData({
        nombre: user.nombre || '',
        email: user.email || '',
        telefono: user.telefono || '',
        genero: user.genero || '',
        municipio: user.municipio || '',
        fechaNacimiento: user.fechaNacimiento || '',
      })
    }
  }, [isAuthenticated, user, router])

  const handleGuardar = async () => {
    try {
      const token = localStorage.getItem('medilink_token')
      const response = await fetch('/api/patient/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.message || 'Error al actualizar perfil')
      }

      const data = await response.json()
      const usuarioActualizado = {
        ...user,
        ...formData,
      }
      localStorage.setItem('medilink_user', JSON.stringify(usuarioActualizado))
      setEditando(false)
      alert('Perfil actualizado exitosamente')
    } catch (error) {
      console.error('[v0] Error updating profile:', error)
      alert(error instanceof Error ? error.message : 'Error al actualizar perfil')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/paciente/dashboard" className="text-3xl font-bold text-blue-600">MediLink</Link>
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
        <h1 className="text-4xl font-bold text-gray-900 mb-8">Mi Perfil</h1>

        {/* Perfil Info */}
        <Card className="p-8 border-0 shadow-md mb-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-gray-900">Información Personal</h2>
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
                <label className="block text-sm font-semibold text-gray-800 mb-2">Teléfono</label>
                <input
                  type="tel"
                  value={formData.telefono}
                  onChange={(e) => setFormData({...formData, telefono: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-2">Género</label>
                  <select
                    value={formData.genero}
                    onChange={(e) => setFormData({...formData, genero: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="">Seleccionar...</option>
                    <option value="masculino">Masculino</option>
                    <option value="femenino">Femenino</option>
                    <option value="otro">Otro</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-2">Municipio</label>
                  <select
                    value={formData.municipio}
                    onChange={(e) => setFormData({...formData, municipio: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="">Seleccionar...</option>
                  </select>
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
                <span className="text-gray-600">Teléfono:</span>
                <span className="font-bold text-gray-900">{formData.telefono || 'No registrado'}</span>
              </div>
              <div className="flex justify-between pb-4 border-b border-gray-200">
                <span className="text-gray-600">Género:</span>
                <span className="font-bold text-gray-900">{formData.genero || 'No especificado'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Municipio:</span>
                <span className="font-bold text-gray-900">{formData.municipio || 'No especificado'}</span>
              </div>
            </div>
          )}
        </Card>

        <Link href="/paciente/dashboard" className="text-blue-600 hover:text-blue-700 font-semibold">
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
