import { ApiResponse, PaginatedResponse } from '@/lib/types'

/**
 * Create a successful API response
 */
export function successResponse<T = any>(
  data: T,
  message?: string
): ApiResponse<T> {
  return {
    success: true,
    data,
    message,
    timestamp: new Date(),
  }
}

/**
 * Create an error API response
 */
export function errorResponse(
  error: string,
  message?: string
): ApiResponse {
  return {
    success: false,
    error,
    message,
    timestamp: new Date(),
  }
}

/**
 * Create a paginated response
 */
export function paginatedResponse<T>(
  data: T[],
  page: number,
  pageSize: number,
  total: number
): PaginatedResponse<T> {
  const totalPages = Math.ceil(total / pageSize)
  return {
    success: true,
    data,
    pagination: {
      page,
      pageSize,
      total,
      totalPages,
    },
    timestamp: new Date(),
  }
}

/**
 * Handle API errors consistently
 */
export function handleApiError(error: unknown) {
  console.error('[API Error]', error)

  if (error instanceof Error) {
    return errorResponse('INTERNAL_ERROR', error.message)
  }

  return errorResponse('UNKNOWN_ERROR', 'An unexpected error occurred')
}
