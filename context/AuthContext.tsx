'use client'

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'

export interface User {
  id: string
  nombre: string
  email: string
  tipo: 'paciente' | 'doctor' | 'admin'
  telefono?: string
  fechaNacimiento?: string
  genero?: string
  departamento?: string
  municipio?: string
  junta?: string
  profesion?: string
  numeroJunta?: string
  especialidad?: string
  precioConsulta?: number
  idDoctor?: string
  licencia?: string
  validado?: boolean
  strikes?: number
}

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, contraseña: string, tipo: 'paciente' | 'doctor' | 'admin') => Promise<void>
  registro: (data: any, tipo: 'paciente' | 'doctor') => Promise<void>
  logout: () => void
  cambiarRol: (nuevoRol: 'paciente' | 'doctor' | 'admin') => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isInitialized, setIsInitialized] = useState(false)

  useEffect(() => {
    if (!isInitialized) {
      const savedUser = localStorage.getItem('medilink_user')
      if (savedUser) {
        try {
          const parsedUser = JSON.parse(savedUser)
          if (parsedUser.id && parsedUser.email && parsedUser.tipo) {
            setUser(parsedUser)
          } else {
            localStorage.removeItem('medilink_user')
          }
        } catch (error) {
          console.error('Error parsing saved user:', error)
          localStorage.removeItem('medilink_user')
        }
      }
      setIsInitialized(true)
      setIsLoading(false)
    }
  }, [isInitialized])

  const login = async (email: string, contraseña: string, tipo: 'paciente' | 'doctor' | 'admin') => {
    setIsLoading(true)
    try {
      console.log('[v0] Iniciando login con email:', email)

      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // FIX: siempre usar "password" (ASCII) para evitar problemas de encoding con ñ
        body: JSON.stringify({ email, password: contraseña }),
      })

      console.log('[v0] Response status:', response.status)

      let data
      try {
        const responseText = await response.text()
        if (responseText.trim().startsWith('<')) {
          throw new Error('El servidor devolvió HTML. Verifica que /api/auth/login exista.')
        }
        data = JSON.parse(responseText)
      } catch (parseError) {
        throw new Error(`Respuesta inválida del servidor: ${parseError instanceof Error ? parseError.message : 'Error desconocido'}`)
      }

      console.log('[v0] Response data:', data)

      if (!response.ok) {
        throw new Error(data?.message || 'Error desconocido en el login')
      }

      if (!data?.success) {
        throw new Error(data?.message || 'Error desconocido en el login')
      }

      const { token, user: loginUser } = data.data

      if (!token || !loginUser) {
        throw new Error('La respuesta del servidor no contiene token o datos de usuario')
      }

      localStorage.setItem('medilink_token', token)

      const userData: User = {
        id: String(loginUser.id),
        nombre: loginUser.name,
        email: loginUser.email,
        tipo: loginUser.type as 'paciente' | 'doctor' | 'admin',
        validado: loginUser.type !== 'doctor',
        strikes: 0,
      }

      localStorage.setItem('medilink_user', JSON.stringify(userData))
      setUser(userData)
      console.log('[v0] Login exitoso')
    } catch (err) {
      console.error('[v0] Error en login:', err)
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  const registro = async (data: any, tipo: 'paciente' | 'doctor') => {
    setIsLoading(true)
    try {
      console.log('[v0] Iniciando registro para tipo:', tipo)

      // FIX: usar "password" y "confirmPassword" (ASCII puro) en lugar de
      // "contraseña"/"confirmContraseña" para evitar que la ñ llegue vacía al servidor
      const registroData = {
        email: data.email,
        password: data.contraseña,           // <-- campo ASCII
        confirmPassword: data.confirmContraseña, // <-- campo ASCII
        userType: tipo,
        nombre: data.nombre,
        apellido: data.apellido || '',
        telefono: data.telefono,
        fechaNacimiento: data.fechaNacimiento,
        genero: data.genero,
        departamento: data.departamento,
        municipio: data.municipio,
        ...(tipo === 'doctor' && {
          junta: data.junta,
          profesion: data.profesion,
          numeroJunta: data.numeroJunta,
          especialidad: data.especialidad,
        }),
      }

      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(registroData),
      })

      console.log('[v0] Response status:', response.status)

      let responseData
      try {
        const responseText = await response.text()
        console.log('[v0] Response text:', responseText.substring(0, 300))
        if (responseText.trim().startsWith('<')) {
          throw new Error('El servidor devolvió HTML. Verifica que /api/auth/register exista.')
        }
        responseData = JSON.parse(responseText)
      } catch (parseError) {
        throw new Error(`Respuesta inválida del servidor: ${parseError instanceof Error ? parseError.message : 'Error desconocido'}`)
      }

      if (!response.ok) {
        const errorMsg = responseData?.message || 'Error desconocido en el registro'
        const errorDetails = responseData?.details || ''
        console.error('[v0] Error en registro:', errorMsg, errorDetails)
        throw new Error(errorMsg)
      }

      if (!responseData?.success) {
        throw new Error(responseData?.message || 'Error desconocido en el registro')
      }

      const { token, user: registerUser } = responseData.data

      if (!token || !registerUser) {
        throw new Error('La respuesta del servidor no contiene token o datos de usuario')
      }

      localStorage.setItem('medilink_token', token)

      const newUser: User = {
        id: String(registerUser.id),
        nombre: registerUser.name,
        email: registerUser.email,
        tipo: registerUser.type as 'paciente' | 'doctor',
        telefono: data.telefono,
        fechaNacimiento: data.fechaNacimiento,
        genero: data.genero,
        departamento: data.departamento,
        municipio: data.municipio,
        ...(tipo === 'doctor' && {
          junta: data.junta,
          profesion: data.profesion,
          numeroJunta: data.numeroJunta,
          especialidad: data.especialidad,
        }),
        validado: tipo === 'paciente',
        strikes: 0,
      }

      localStorage.setItem('medilink_user', JSON.stringify(newUser))
      setUser(newUser)
      console.log('[v0] Registro exitoso')
    } catch (err) {
      console.error('[v0] Error en registro:', err)
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  const cambiarRol = (nuevoRol: 'paciente' | 'doctor' | 'admin') => {
    if (user) {
      const usuarioActualizado = { ...user, tipo: nuevoRol }
      localStorage.setItem('medilink_user', JSON.stringify(usuarioActualizado))
      setUser(usuarioActualizado)
    }
  }

  const logout = () => {
    localStorage.removeItem('medilink_user')
    localStorage.removeItem('medilink_token')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, isLoading, login, registro, logout, cambiarRol }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}