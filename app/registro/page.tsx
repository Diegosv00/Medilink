'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import { validaciones } from '@/lib/validations'
import { Navbar } from '@/components/Navbar'
import { departamentos, juntas, especialidades } from '@/lib/constants'
import { Eye, EyeOff } from 'lucide-react'

type UserType = 'paciente' | 'doctor'

function calcularEdad(fecha: string) {
  const nacimiento = new Date(fecha)
  const hoy = new Date()
  let edad = hoy.getFullYear() - nacimiento.getFullYear()
  const mes = hoy.getMonth() - nacimiento.getMonth()
  if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) edad--
  return edad
}

export default function RegistroPage() {
  const router = useRouter()
  const { registro } = useAuth()

  const [tipoUsuario, setTipoUsuario] = useState<UserType>('paciente')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showSuccessModal, setShowSuccessModal] = useState(false)

  const [nombre, setNombre] = useState('')
  const [apellido, setApellido] = useState('')
  const [email, setEmail] = useState('')
  const [contraseña, setContraseña] = useState('')
  const [confirmContraseña, setConfirmContraseña] = useState('')
  const [telefono, setTelefono] = useState('')
  const [fechaNacimiento, setFechaNacimiento] = useState('')
  const [departamento, setDepartamento] = useState('')
  const [municipio, setMunicipio] = useState('')
  const [genero, setGenero] = useState('')

  const [junta, setJunta] = useState('')
  const [profesion, setProfesion] = useState('')
  const [numeroJunta, setNumeroJunta] = useState('')
  const [especialidad, setEspecialidad] = useState('')

  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validarCampo = (field: string, valor: string) => {
    let fieldError = ''

    switch (field) {
      case 'nombre':
        if (!valor) fieldError = 'El nombre es requerido'
        else if (!/^[a-záéíóúñ\s]{3,50}$/i.test(valor)) fieldError = 'Solo letras, 3-50 caracteres'
        break

      case 'apellido':
        if (!valor) fieldError = 'El apellido es requerido'
        else if (!/^[a-záéíóúñ\s]{2,50}$/i.test(valor)) fieldError = 'Solo letras, 2-50 caracteres'
        break

      case 'email':
        fieldError = validaciones.email(valor).error || ''
        break

      case 'telefono':
        if (!valor) fieldError = 'El teléfono es requerido'
        else if (!/^\d{8}$/.test(valor)) fieldError = 'Exactamente 8 dígitos'
        break

      case 'contraseña':
        fieldError = validaciones.contraseña(valor).error || ''
        break

      case 'confirmContraseña':
        if (!valor) fieldError = 'Confirma tu contraseña'
        else if (valor !== contraseña) fieldError = 'Las contraseñas no coinciden'
        break

      case 'fechaNacimiento':
        if (!valor) fieldError = 'La fecha de nacimiento es requerida'
        else if (calcularEdad(valor) < 18) fieldError = 'Debes ser mayor de 18 años'
        break

      case 'departamento':
        if (!valor) fieldError = 'El departamento es requerido'
        break

      case 'municipio':
        if (!valor) fieldError = 'El municipio es requerido'
        break

      case 'genero':
        if (!valor) fieldError = 'El género es requerido'
        break

      case 'profesion':
        if (tipoUsuario === 'doctor' && !valor) fieldError = 'La profesión es requerida'
        else if (tipoUsuario === 'doctor' && !/^[a-záéíóúñ\s]{2,}$/i.test(valor)) fieldError = 'Solo letras'
        break

      case 'numeroJunta':
        if (tipoUsuario === 'doctor' && !valor) fieldError = 'El número de junta es requerido'
        else if (tipoUsuario === 'doctor' && !/^\d{6,10}$/.test(valor)) fieldError = '6-10 dígitos'
        break

      case 'junta':
        if (tipoUsuario === 'doctor' && !valor) fieldError = 'La junta es requerida'
        break

      case 'especialidad':
        if (tipoUsuario === 'doctor' && !valor) fieldError = 'La especialidad es requerida'
        break
    }

    setErrors(prev => ({
      ...prev,
      [field]: fieldError
    }))
  }

  const handleBlur = (field: string) => {
    setTouched(prev => ({ ...prev, [field]: true }))

    const values: Record<string, string> = {
      nombre,
      apellido,
      email,
      contraseña,
      confirmContraseña,
      telefono,
      fechaNacimiento,
      departamento,
      municipio,
      genero,
      profesion,
      numeroJunta,
      junta,
      especialidad
    }

    validarCampo(field, values[field] || '')
  }

  const handleChange = (field: string, valor: string) => {
    if (field === 'nombre' && !/^[a-záéíóúñ\s]*$/i.test(valor)) return
    if (field === 'apellido' && !/^[a-záéíóúñ\s]*$/i.test(valor)) return
    if (field === 'telefono' && !/^\d*$/.test(valor)) return
    if (field === 'telefono' && valor.length > 8) return
    if (field === 'numeroJunta' && !/^\d*$/.test(valor)) return
    if (field === 'numeroJunta' && valor.length > 10) return
    if (field === 'profesion' && !/^[a-záéíóúñ\s]*$/i.test(valor)) return

    const handlers: Record<string, (val: string) => void> = {
      nombre: setNombre,
      apellido: setApellido,
      email: setEmail,
      contraseña: setContraseña,
      confirmContraseña: setConfirmContraseña,
      telefono: setTelefono,
      fechaNacimiento: setFechaNacimiento,
      profesion: setProfesion,
      numeroJunta: setNumeroJunta
    }

    if (handlers[field]) handlers[field](valor)

    if (touched[field]) validarCampo(field, valor)
  }

  const getMunicipios = () => {
    const dept = departamentos.find((d: any) => String(d.id) === String(departamento))
    return dept?.municipios || []
  }

  const isFormValid = () => {
    const baseValida =
      !!nombre &&
      !!apellido &&
      !!email &&
      !!telefono &&
      !!contraseña &&
      !!confirmContraseña &&
      !!fechaNacimiento &&
      !!genero &&
      !!departamento &&
      !!municipio &&
      !errors.nombre &&
      !errors.apellido &&
      !errors.email &&
      !errors.telefono &&
      !errors.contraseña &&
      !errors.confirmContraseña &&
      !errors.fechaNacimiento &&
      !errors.departamento &&
      !errors.municipio &&
      !errors.genero &&
      calcularEdad(fechaNacimiento) >= 18

    if (tipoUsuario === 'paciente') return baseValida

    return (
      baseValida &&
      !!junta &&
      !!profesion &&
      !!numeroJunta &&
      !!especialidad &&
      !errors.junta &&
      !errors.profesion &&
      !errors.numeroJunta &&
      !errors.especialidad
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const tieneErrores = Object.values(errors).some(err => err !== '')
    if (tieneErrores) {
      setError('Por favor completa todos los campos correctamente')
      return
    }

    if (
      !nombre ||
      !apellido ||
      !email ||
      !telefono ||
      !contraseña ||
      !confirmContraseña ||
      !fechaNacimiento ||
      !genero ||
      !departamento ||
      !municipio
    ) {
      setError('Por favor completa todos los campos obligatorios')
      return
    }

    if (calcularEdad(fechaNacimiento) < 18) {
      setError('Debes ser mayor de 18 años')
      return
    }

    if (tipoUsuario === 'doctor' && (!junta || !profesion || !numeroJunta || !especialidad)) {
      setError('Por favor completa la información profesional')
      return
    }

    setLoading(true)
    setError('')

    try {
      console.log('Datos enviados al registro:', {
        nombre,
        apellido,
        email,
        telefono,
        fechaNacimiento,
        genero,
        departamento,
        municipio,
        junta,
        especialidad
      })

      await registro(
        {
          nombre,
          apellido,
          email,
          contraseña,
          confirmContraseña,
          telefono,
          fechaNacimiento,
          genero,
          departamento,
          municipio,
          ...(tipoUsuario === 'doctor' && {
            junta,
            profesion,
            numeroJunta,
            especialidad
          })
        },
        tipoUsuario
      )

      setShowSuccessModal(true)

      setTimeout(() => {
        if (tipoUsuario === 'paciente') {
          router.push('/login')
        } else {
          router.push('/')
        }
      }, 4000)
    } catch (err: any) {
      setError(err.message || 'Error al registrarse')
    } finally {
      setLoading(false)
    }
  }

  if (showSuccessModal) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-4xl">✓</span>
            </div>

            {tipoUsuario === 'paciente' ? (
              <>
                <h2 className="text-2xl font-bold text-gray-900 mb-3">¡Registro Exitoso!</h2>
                <p className="text-gray-600">Tu cuenta ha sido creada. Redirigiendo al login...</p>
              </>
            ) : (
              <>
                <h2 className="text-2xl font-bold text-gray-900 mb-3">Registro Enviado</h2>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4 text-left">
                  <p className="text-sm text-gray-700 mb-2">
                    <span className="font-semibold">Tu perfil está en revisión</span>
                  </p>
                  <p className="text-xs text-gray-600 mb-3">
                    Nuestro equipo validará tu información profesional en <span className="font-semibold">24 a 48 horas</span>.
                  </p>
                  <p className="text-xs text-gray-600 mb-3">
                    Recibirás un correo en <span className="font-semibold">{email}</span> con la confirmación de tu validación.
                  </p>
                  <p className="text-xs text-blue-600 font-semibold">¡Gracias por confiar en MediLink!</p>
                </div>
                <p className="text-sm text-gray-600">Redirigiendo al inicio...</p>
              </>
            )}

            <div className="mt-6">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-r-blue-600"></div>
            </div>
          </div>
        </main>
      </>
    )
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 py-12 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-gray-900 mb-2">Crear Cuenta</h1>
              <p className="text-gray-600">Regístrate como {tipoUsuario === 'paciente' ? 'Paciente' : 'Doctor'}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-8">
              {(['paciente', 'doctor'] as UserType[]).map(tipo => (
                <button
                  key={tipo}
                  type="button"
                  onClick={() => {
                    setTipoUsuario(tipo)
                    setErrors({})
                    setTouched({})
                    setError('')
                    setDepartamento('')
                    setMunicipio('')
                    setJunta('')
                    setProfesion('')
                    setNumeroJunta('')
                    setEspecialidad('')
                  }}
                  className={`py-3 px-4 rounded-lg font-semibold transition-all ${
                    tipoUsuario === tipo
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {tipo === 'paciente' ? '👤 Paciente' : '👨‍⚕️ Doctor'}
                </button>
              ))}
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <InputField
                label="Nombre"
                type="text"
                value={nombre}
                onChange={(e: any) => handleChange('nombre', e.target.value)}
                onBlur={() => handleBlur('nombre')}
                error={errors.nombre}
                touched={touched.nombre}
                placeholder="Tu nombre"
              />

              <InputField
                label="Apellido"
                type="text"
                value={apellido}
                onChange={(e: any) => handleChange('apellido', e.target.value)}
                onBlur={() => handleBlur('apellido')}
                error={errors.apellido}
                touched={touched.apellido}
                placeholder="Tus apellidos"
              />

              <InputField
                label="Correo Electrónico"
                type="email"
                value={email}
                onChange={(e: any) => handleChange('email', e.target.value)}
                onBlur={() => handleBlur('email')}
                error={errors.email}
                touched={touched.email}
                placeholder="tu@email.com"
              />

              <InputField
                label="Teléfono (8 dígitos)"
                type="tel"
                value={telefono}
                onChange={(e: any) => handleChange('telefono', e.target.value)}
                onBlur={() => handleBlur('telefono')}
                error={errors.telefono}
                touched={touched.telefono}
                placeholder="12345678"
                maxLength={8}
              />

              <PasswordField
                label="Contraseña"
                value={contraseña}
                onChange={(e: any) => handleChange('contraseña', e.target.value)}
                onBlur={() => handleBlur('contraseña')}
                error={errors.contraseña}
                touched={touched.contraseña}
              />

              <InputField
                label="Confirmar Contraseña"
                type="password"
                value={confirmContraseña}
                onChange={(e: any) => handleChange('confirmContraseña', e.target.value)}
                onBlur={() => handleBlur('confirmContraseña')}
                error={errors.confirmContraseña}
                touched={touched.confirmContraseña}
                placeholder="Repite tu contraseña"
              />

              <InputField
                label="Fecha de Nacimiento"
                type="date"
                value={fechaNacimiento}
                onChange={(e: any) => {
                  setFechaNacimiento(e.target.value)
                  if (touched.fechaNacimiento) validarCampo('fechaNacimiento', e.target.value)
                }}
                onBlur={() => handleBlur('fechaNacimiento')}
                error={errors.fechaNacimiento}
                touched={touched.fechaNacimiento}
              />

              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-2">Género</label>
                <select
                  value={genero}
                  onChange={(e) => {
                    setGenero(e.target.value)
                    if (touched.genero) validarCampo('genero', e.target.value)
                  }}
                  onBlur={() => handleBlur('genero')}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Selecciona tu género</option>
                  <option value="masculino">Masculino</option>
                  <option value="femenino">Femenino</option>
                  <option value="otro">Otro</option>
                  <option value="prefiero no decir">Prefiero no decir</option>
                </select>
                {errors.genero && touched.genero && <p className="mt-2 text-red-600 text-sm">✗ {errors.genero}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-2">Departamento</label>
                <select
                  value={departamento}
                  onChange={(e) => {
                    setDepartamento(String(e.target.value))
                    setMunicipio('')
                    if (touched.departamento) validarCampo('departamento', String(e.target.value))
                  }}
                  onBlur={() => handleBlur('departamento')}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Selecciona tu departamento</option>
                  {departamentos.map((dept: any) => (
                    <option key={String(dept.id)} value={String(dept.id)}>
                      {dept.nombre}
                    </option>
                  ))}
                </select>
                {errors.departamento && touched.departamento && <p className="mt-2 text-red-600 text-sm">✗ {errors.departamento}</p>}
              </div>

              {departamento && (
                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-2">Municipio</label>
                  <select
                    value={municipio}
                    onChange={(e) => {
                      setMunicipio(String(e.target.value))
                      if (touched.municipio) validarCampo('municipio', String(e.target.value))
                    }}
                    onBlur={() => handleBlur('municipio')}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Selecciona tu municipio</option>
                    {getMunicipios().map((mun: any) => (
                      <option key={String(mun.id)} value={String(mun.id)}>
                        {mun.nombre}
                      </option>
                    ))}
                  </select>
                  {errors.municipio && touched.municipio && <p className="mt-2 text-red-600 text-sm">✗ {errors.municipio}</p>}
                </div>
              )}

              {tipoUsuario === 'doctor' && (
                <>
                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">Junta de Vigilancia</label>
                    <select
                      value={junta}
                      onChange={(e) => {
                        setJunta(String(e.target.value))
                        if (touched.junta) validarCampo('junta', String(e.target.value))
                      }}
                      onBlur={() => handleBlur('junta')}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Selecciona tu junta</option>
                      {juntas.map((j: any) => (
                        <option key={String(j.id)} value={String(j.id)}>
                          {j.nombre}
                        </option>
                      ))}
                    </select>
                    {errors.junta && touched.junta && <p className="mt-2 text-red-600 text-sm">✗ {errors.junta}</p>}
                  </div>

                  <InputField
                    label="Profesión"
                    type="text"
                    value={profesion}
                    onChange={(e: any) => handleChange('profesion', e.target.value)}
                    onBlur={() => handleBlur('profesion')}
                    error={errors.profesion}
                    touched={touched.profesion}
                    placeholder="Médico, Enfermero, Dentista, etc."
                  />

                  <InputField
                    label="Número de Junta"
                    type="text"
                    value={numeroJunta}
                    onChange={(e: any) => handleChange('numeroJunta', e.target.value)}
                    onBlur={() => handleBlur('numeroJunta')}
                    error={errors.numeroJunta}
                    touched={touched.numeroJunta}
                    placeholder="6-10 dígitos"
                    maxLength={10}
                  />

                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">Especialidad</label>
                    <select
                      value={especialidad}
                      onChange={(e) => {
                        setEspecialidad(String(e.target.value))
                        if (touched.especialidad) validarCampo('especialidad', String(e.target.value))
                      }}
                      onBlur={() => handleBlur('especialidad')}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Selecciona tu especialidad</option>
                      {especialidades.map((esp: any) => (
                        <option key={String(esp.id)} value={String(esp.id)}>
                          {esp.nombre}
                        </option>
                      ))}
                    </select>
                    {errors.especialidad && touched.especialidad && <p className="mt-2 text-red-600 text-sm">✗ {errors.especialidad}</p>}
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={!isFormValid() || loading}
                className={`w-full py-3 px-4 rounded-lg font-bold transition-all text-white ${
                  isFormValid() && !loading
                    ? 'bg-blue-600 hover:bg-blue-700 cursor-pointer'
                    : 'bg-gray-400 cursor-not-allowed'
                }`}
              >
                {loading ? 'Creando cuenta...' : 'Crear Cuenta'}
              </button>
            </form>

            <div className="mt-6 text-center text-sm text-gray-600">
              <p>
                ¿Ya tienes cuenta?{' '}
                <Link href="/login" className="text-blue-600 hover:underline font-semibold">
                  Inicia sesión aquí
                </Link>
              </p>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}

function InputField({ label, error, touched, ...props }: any) {
  return (
    <div>
      <label className="block text-sm font-semibold text-gray-800 mb-2">{label}</label>
      <input
        {...props}
        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-all ${
          error && touched
            ? 'border-red-500 bg-red-50 focus:ring-red-500'
            : 'border-gray-300 focus:ring-blue-500'
        }`}
      />
      {error && touched && <p className="mt-2 text-red-600 text-sm">✗ {error}</p>}
    </div>
  )
}

function PasswordField({ label, value, error, touched, ...props }: any) {
  const [showPassword, setShowPassword] = useState(false)
  const resultado = validaciones.contraseña(value)

  const fortalezaMap: { [key: string]: number } = {
    debil: 0,
    normal: 2,
    fuerte: 3,
    'muy-fuerte': 4
  }

  const strength = fortalezaMap[resultado.fortaleza || 'debil'] || 0
  const strengthLabels = ['Muy débil', 'Débil', 'Normal', 'Fuerte', 'Muy Fuerte']
  const strengthColors = ['bg-red-500', 'bg-yellow-500', 'bg-blue-500', 'bg-green-500', 'bg-green-600']

  return (
    <div>
      <label className="block text-sm font-semibold text-gray-800 mb-2">{label}</label>
      <div className="relative">
        <input
          type={showPassword ? 'text' : 'password'}
          value={value}
          {...props}
          className={`w-full px-4 py-3 pr-12 border rounded-lg focus:outline-none focus:ring-2 transition-all ${
            error && touched
              ? 'border-red-500 bg-red-50 focus:ring-red-500'
              : 'border-gray-300 focus:ring-blue-500'
          }`}
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-800 transition"
        >
          {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
        </button>
      </div>

      {value && (
        <div className="mt-2">
          <div className="flex gap-1 mb-1">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className={`h-1 flex-1 rounded ${i < strength ? strengthColors[i] : 'bg-gray-300'}`}
              />
            ))}
          </div>
          <p className="text-xs text-gray-600">{strengthLabels[strength]}</p>
        </div>
      )}

      {error && touched && <p className="mt-2 text-red-600 text-sm">✗ {error}</p>}
    </div>
  )
}