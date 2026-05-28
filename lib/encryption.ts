// Simple encryption utility for client-side data protection
// In production, use a proper encryption library like TweetNaCl.js or libsodium.js

const SECRET_KEY = 'medilink_secret_2024_sv';

export function encryptData(data: string): string {
  try {
    // Simple Base64 encoding + XOR with secret key
    // In production: use proper encryption (AES-256, ChaCha20, etc.)
    const encoded = btoa(data);
    let encrypted = '';
    for (let i = 0; i < encoded.length; i++) {
      encrypted += String.fromCharCode(
        encoded.charCodeAt(i) ^ SECRET_KEY.charCodeAt(i % SECRET_KEY.length)
      );
    }
    return btoa(encrypted);
  } catch (error) {
    console.error('Encryption error:', error);
    return data;
  }
}

export function decryptData(encrypted: string): string {
  try {
    const data = atob(encrypted);
    let decrypted = '';
    for (let i = 0; i < data.length; i++) {
      decrypted += String.fromCharCode(
        data.charCodeAt(i) ^ SECRET_KEY.charCodeAt(i % SECRET_KEY.length)
      );
    }
    return atob(decrypted);
  } catch (error) {
    console.error('Decryption error:', error);
    return encrypted;
  }
}

// Hash password with simple implementation (in production use bcryptjs)
export function hashPassword(password: string): string {
  let hash = 0;
  if (password.length === 0) return hash.toString();
  
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  
  return Math.abs(hash).toString(16);
}

export function verifyPassword(password: string, hash: string): boolean {
  return hashPassword(password) === hash;
}

// Never store full card numbers, only last 4 digits
export function maskCardNumber(cardNumber: string): string {
  const last4 = cardNumber.slice(-4);
  return `****-****-****-${last4}`;
}

export function encryptSensitiveData(data: Record<string, any>): Record<string, any> {
  const encrypted: Record<string, any> = { ...data };
  
  // Encrypt card data if present
  if (data.numeroTarjeta) {
    encrypted.numeroTarjeta = maskCardNumber(data.numeroTarjeta);
  }
  
  // Encrypt bank account if present
  if (data.numeroCuenta) {
    encrypted.numeroCuenta = encryptData(data.numeroCuenta);
  }
  
  // Hash password
  if (data.contraseña) {
    encrypted.contraseña = hashPassword(data.contraseña);
  }
  
  return encrypted;
}
