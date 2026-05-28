// Validadores especializados para MediLink

export const validaciones = {
  // Nombre: solo letras y espacios, mín 3 caracteres
  nombre: (valor: string): { valido: boolean; error?: string } => {
    if (!valor || valor.trim().length === 0) {
      return { valido: false, error: 'El nombre es requerido' }
    }
    if (!/^[a-záéíóúñ\s]{3,50}$/i.test(valor)) {
      return { valido: false, error: 'Solo letras, mínimo 3 caracteres' }
    }
    return { valido: true }
  },

  // Email: formato válido
  email: (valor: string): { valido: boolean; error?: string } => {
    if (!valor || valor.trim().length === 0) {
      return { valido: false, error: 'El correo es requerido' }
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)) {
      return { valido: false, error: 'Correo inválido' }
    }
    return { valido: true }
  },

  // Teléfono: exactamente 8 dígitos
  telefono: (valor: string): { valido: boolean; error?: string } => {
    if (!valor || valor.trim().length === 0) {
      return { valido: false, error: 'El teléfono es requerido' }
    }
    if (!/^\d{8}$/.test(valor.replace(/\D/g, ''))) {
      return { valido: false, error: 'Solo números, exactamente 8 dígitos' }
    }
    return { valido: true }
  },

  // Contraseña: 8+ caracteres, mayúscula, minúscula, número
  contraseña: (valor: string): { valido: boolean; error?: string; fortaleza?: 'debil' | 'normal' | 'fuerte' | 'muy-fuerte' } => {
    if (!valor || valor.length === 0) {
      return { valido: false, error: 'La contraseña es requerida' }
    }
    
    if (valor.length < 8) {
      return { valido: false, error: 'Mínimo 8 caracteres' }
    }

    const tieneMayuscula = /[A-Z]/.test(valor)
    const tieneMinuscula = /[a-z]/.test(valor)
    const tieneNumero = /\d/.test(valor)
    const tieneEspecial = /[!@#$%^&*]/.test(valor)

    if (!tieneMayuscula || !tieneMinuscula || !tieneNumero) {
      return {
        valido: false,
        error: 'Debe incluir mayúscula, minúscula y número',
        fortaleza: 'debil'
      }
    }

    let fortaleza: 'debil' | 'normal' | 'fuerte' | 'muy-fuerte' = 'normal'
    if (valor.length >= 12 && tieneEspecial) {
      fortaleza = 'muy-fuerte'
    } else if (valor.length >= 12 || tieneEspecial) {
      fortaleza = 'fuerte'
    }

    return { valido: true, fortaleza }
  },

  // Fecha de nacimiento: >= 18 años
  fechaNacimiento: (valor: string): { valido: boolean; error?: string; edad?: number } => {
    if (!valor || valor.trim().length === 0) {
      return { valido: false, error: 'La fecha de nacimiento es requerida' }
    }

    const fecha = new Date(valor)
    const hoy = new Date()
    
    if (isNaN(fecha.getTime())) {
      return { valido: false, error: 'Fecha inválida' }
    }

    if (fecha > hoy) {
      return { valido: false, error: 'La fecha no puede ser futura' }
    }

    const edad = hoy.getFullYear() - fecha.getFullYear()
    const mesActual = hoy.getMonth()
    const mesNacimiento = fecha.getMonth()

    if (mesActual < mesNacimiento || (mesActual === mesNacimiento && hoy.getDate() < fecha.getDate())) {
      return { valido: edad - 1 >= 18, error: edad - 1 < 18 ? 'Debe ser mayor de 18 años' : undefined, edad: edad - 1 }
    }

    return { valido: edad >= 18, error: edad < 18 ? 'Debe ser mayor de 18 años' : undefined, edad }
  },

  // Tarjeta: 16 dígitos (15 para Amex)
  numeroTarjeta: (valor: string): { valido: boolean; error?: string; red?: string } => {
    if (!valor) {
      return { valido: false, error: 'Número de tarjeta requerido' }
    }

    const solo = valor.replace(/\D/g, '')
    
    // Detectar red
    let red = 'unknown'
    if (/^4/.test(solo)) red = 'visa'
    else if (/^5[1-5]/.test(solo)) red = 'mastercard'
    else if (/^3[47]/.test(solo)) red = 'amex'
    else if (/^6(?:011|5)/.test(solo)) red = 'discover'

    const esAmex = red === 'amex'
    const longitudEsperada = esAmex ? 15 : 16

    if (solo.length !== longitudEsperada) {
      return { valido: false, error: `Número de tarjeta inválido (${longitudEsperada} dígitos)`, red }
    }

    // Validar Luhn
    if (!validarLuhn(solo)) {
      return { valido: false, error: 'Número de tarjeta inválido', red }
    }

    return { valido: true, red }
  },

  // Nombre titular: solo letras y espacios
  nombreTitular: (valor: string): { valido: boolean; error?: string } => {
    if (!valor || valor.trim().length === 0) {
      return { valido: false, error: 'Nombre del titular es requerido' }
    }
    if (!/^[a-záéíóúñ\s]{3,}$/i.test(valor)) {
      return { valido: false, error: 'Solo letras y espacios' }
    }
    return { valido: true }
  },

  // Fecha expiración: MM/AA
  fechaExpiracion: (valor: string): { valido: boolean; error?: string } => {
    if (!valor) {
      return { valido: false, error: 'Fecha de expiración requerida' }
    }

    const partes = valor.split('/')
    if (partes.length !== 2) {
      return { valido: false, error: 'Formato: MM/AA' }
    }

    const mes = parseInt(partes[0], 10)
    const año = parseInt(partes[1], 10)

    if (isNaN(mes) || isNaN(año) || mes < 1 || mes > 12) {
      return { valido: false, error: 'Mes o año inválido' }
    }

    const ahora = new Date()
    const mesActual = ahora.getMonth() + 1
    const añoActual = ahora.getFullYear() % 100

    if (año < añoActual || (año === añoActual && mes < mesActual)) {
      return { valido: false, error: 'Tarjeta expirada' }
    }

    return { valido: true }
  },

  // CVV: 3-4 dígitos
  cvv: (valor: string): { valido: boolean; error?: string } => {
    if (!valor) {
      return { valido: false, error: 'CVV requerido' }
    }
    if (!/^\d{3,4}$/.test(valor)) {
      return { valido: false, error: 'CVV inválido (3-4 dígitos)' }
    }
    return { valido: true }
  },

  // Licencia médica: 6-10 dígitos
  licencia: (valor: string): { valido: boolean; error?: string } => {
    if (!valor || valor.trim().length === 0) {
      return { valido: false, error: 'Licencia médica es requerida' }
    }
    if (!/^\d{6,10}$/.test(valor)) {
      return { valido: false, error: 'Solo números, entre 6 y 10 dígitos' }
    }
    return { valido: true }
  },

  // Precio consulta: número positivo, máx 5 dígitos
  precioConsulta: (valor: string): { valido: boolean; error?: string } => {
    if (!valor || valor.trim().length === 0) {
      return { valido: false, error: 'Precio es requerido' }
    }
    const numero = parseFloat(valor)
    if (isNaN(numero) || numero <= 0 || numero > 99999) {
      return { valido: false, error: 'Precio debe ser entre 0.01 y 99999' }
    }
    return { valido: true }
  },
}

// Validar algoritmo Luhn para tarjetas
function validarLuhn(numero: string): boolean {
  let suma = 0
  let esSegundo = false
  
  for (let i = numero.length - 1; i >= 0; i--) {
    let digito = parseInt(numero.charAt(i), 10)
    
    if (esSegundo) {
      digito *= 2
      if (digito > 9) {
        digito -= 9
      }
    }
    
    suma += digito
    esSegundo = !esSegundo
  }
  
  return suma % 10 === 0
}

// Helper para formatear teléfono
export function formatearTelefono(valor: string): string {
  const solo = valor.replace(/\D/g, '').slice(0, 8)
  return solo
}

// Helper para formatear tarjeta
export function formatearTarjeta(valor: string): string {
  const solo = valor.replace(/\D/g, '').slice(0, 16)
  return solo.replace(/(\d{4})(?=\d)/g, '$1 ')
}

// Helper para formatear expiración
export function formatearExpiracion(valor: string): string {
  const solo = valor.replace(/\D/g, '').slice(0, 4)
  if (solo.length >= 2) {
    return `${solo.slice(0, 2)}/${solo.slice(2, 4)}`
  }
  return solo
}

// Helper para enmascarar CVV
export function enmascararCVV(valor: string): string {
  return '•'.repeat(valor.length)
}
