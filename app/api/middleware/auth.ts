import { NextRequest, NextResponse } from 'next/server'
import * as jwt from 'jsonwebtoken'
import { errorResponse } from '@/app/api/utils/response'

const JWT_SECRET = process.env.JWT_SECRET || 'medilink-secreto-super-largo-2024-cambiame'

export interface TokenPayload {
  id: number
  email: string
  type: string
  name: string
  iat?: number
  exp?: number
}

export interface AuthenticatedRequest extends NextRequest {
  user?: TokenPayload
}

/**
 * Verifica un token JWT recibido como STRING
 * Usado en rutas que extraen el token manualmente
 */
export function verifyToken(token: string): TokenPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as TokenPayload
    return decoded
  } catch {
    return null
  }
}

/**
 * Extrae y verifica el token desde el header Authorization de un NextRequest
 */
export function verifyTokenFromRequest(request: NextRequest): TokenPayload | null {
  const authHeader = request.headers.get('authorization')
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null
  return verifyToken(authHeader.substring(7))
}

/**
 * Middleware: requiere autenticación
 */
export async function requireAuth(request: NextRequest): Promise<TokenPayload | NextResponse> {
  const user = verifyTokenFromRequest(request)
  if (!user) {
    return NextResponse.json(
      errorResponse('UNAUTHORIZED', 'Token inválido o expirado'),
      { status: 401 }
    )
  }
  return user
}

/**
 * Middleware: requiere rol específico
 */
export async function requireRole(
  request: NextRequest,
  ...allowedRoles: string[]
): Promise<TokenPayload | NextResponse> {
  const user = await requireAuth(request)
  if (user instanceof NextResponse) return user

  if (!allowedRoles.includes(user.type)) {
    return NextResponse.json(
      errorResponse('FORBIDDEN', 'Permisos insuficientes'),
      { status: 403 }
    )
  }
  return user
}

/**
 * Crea un JWT token
 */
export function createToken(
  userId: number,
  email: string,
  userType: string,
  userName: string
): string {
  const expiresIn = parseInt(process.env.JWT_EXPIRATION || '3600', 10)
  return jwt.sign(
    { id: userId, email, type: userType, name: userName },
    JWT_SECRET,
    { expiresIn }
  )
}

/**
 * Decodifica un token sin verificar (para inspección)
 */
export function decodeToken(token: string) {
  return jwt.decode(token)
}
