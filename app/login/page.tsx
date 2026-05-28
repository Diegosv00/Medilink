'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import { validaciones } from '@/lib/validations'
import { Navbar } from '@/components/Navbar'
import { Home, Eye, EyeOff } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [contraseña, setContraseña] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [touched, setTouched] = useState({ email: false, contraseña: false })
  const [errors, setErrors] = useState({ email: '', contraseña: '' })

  // Detectar tipo de usuario basado en email
  const detectTipoUsuario = (emailValue: string): 'paciente' | 'doctor' | 'admin' => {
    if (emailValue === 'doctor@demo.com') return 'doctor'
    if (emailValue === 'admin@demo.com') return 'admin'
    return 'paciente'
  }

  const handleBlur = (field: string) => {
    setTouched(prev => ({ ...prev, [field]: true }))
    validarCampo(field, field === 'email' ? email : contraseña)
  }

  const validarCampo = (field: string, valor: string) => {
    if (field === 'email') {
      const validEmail = validaciones.email(valor)
      setErrors(prev => ({
        ...prev,
        email: validEmail.error || ''
      }))
    } else if (field === 'contraseña') {
      if (!valor) {
        setErrors(prev => ({
          ...prev,
          contraseña: 'La contraseña es requerida'
        }))
      } else {
        setErrors(prev => ({
          ...prev,
          contraseña: ''
        }))
      }
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!email || !contraseña) {
      setError('Por favor completa todos los campos')
      return
    }

    const validEmail = validaciones.email(email)
    if (!validEmail.valido) {
      setError('Correo inválido')
      return
    }

    setLoading(true)
    setError('')

    try {
      const tipoDetectado = detectTipoUsuario(email)
      await login(email, contraseña, tipoDetectado)
      
      // Redirigir según tipo de usuario
      if (tipoDetectado === 'paciente') {
        router.push('/paciente/dashboard')
      } else if (tipoDetectado === 'doctor') {
        router.push('/doctor/dashboard')
      } else {
        router.push('/admin/dashboard')
      }
    } catch (err: any) {
      setError(err.message || 'Email o contraseña incorrectos')
    } finally {
      setLoading(false)
    }
  }

  const isFormValid = email && contraseña && !errors.email && !errors.contraseña

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center p-4 py-12">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            {/* Header */}
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-gray-900 mb-2">Iniciar Sesión</h1>
              <p className="text-gray-600">Accede a tu cuenta MediLink</p>
            </div>



            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Email */}
              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-2">Correo Electrónico</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onBlur={() => handleBlur('email')}
                  placeholder="tu@email.com"
                  className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-all ${
                    errors.email && touched.email
                      ? 'border-red-500 bg-red-50 focus:ring-red-500'
                      : 'border-gray-300 focus:ring-blue-500'
                  }`}
                />
                {errors.email && touched.email && (
                  <div className="mt-2 text-red-600 text-sm">✗ {errors.email}</div>
                )}
              </div>

              {/* Contraseña */}
              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-2">Contraseña</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={contraseña}
                    onChange={(e) => setContraseña(e.target.value)}
                    onBlur={() => handleBlur('contraseña')}
                    placeholder="Tu contraseña"
                    className={`w-full px-4 py-3 pr-12 border rounded-lg focus:outline-none focus:ring-2 transition-all ${
                      errors.contraseña && touched.contraseña
                        ? 'border-red-500 bg-red-50 focus:ring-red-500'
                        : 'border-gray-300 focus:ring-blue-500'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-800 transition"
                  >
                    {showPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
                {errors.contraseña && touched.contraseña && (
                  <div className="mt-2 text-red-600 text-sm">✗ {errors.contraseña}</div>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={!isFormValid || loading}
                className={`w-full py-3 px-4 rounded-lg font-bold transition-all ${
                  isFormValid && !loading
                    ? 'bg-blue-600 text-white hover:bg-blue-700 cursor-pointer'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                {loading ? (
                  <>
                    <div className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-r-transparent"></div>
                    Iniciando...
                  </>
                ) : (
                  'Iniciar Sesión'
                )}
              </button>
            </form>

            {/* Footer */}
            <div className="mt-6 text-center text-sm text-gray-600 space-y-2">
              <p>¿No tienes cuenta? <Link href="/registro" className="text-blue-600 hover:underline font-semibold">Regístrate aquí</Link></p>
              <div className="mt-4 pt-4 border-t border-gray-200 text-xs text-gray-500 space-y-1">
                <p className="font-semibold text-gray-700">Demo:</p>
                <p>paciente@demo.com / Demo123</p>
                <p>doctor@demo.com / Demo123</p>
                <p>admin@demo.com / Demo123</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
