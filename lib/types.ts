// User and Authentication Types
export interface Usuario {
  UsuarioID: number
  Email: string
  NombreUsuario: string
  Contraseña: string
  Telefono: string
  FechaRegistro: Date
  EstadoUsuario: 'activo' | 'suspendido' | 'bloqueado' | 'inactivo'
  TipoUsuario: 'paciente' | 'doctor' | 'admin'
  UltimaActividad?: Date
}

export interface Paciente {
  PacienteID: number
  UsuarioID: number
  Nombre: string
  Apellido: string
  FechaNacimiento?: Date
  Sexo?: 'M' | 'F' | 'Otro'
  TipoSangre?: string
  Alergias?: string
  DepartamentoID?: number
  MunicipioID?: number
  Direccion?: string
  ContactoEmergencia?: string
  TelefonoEmergencia?: string
  ContactoFamiliar?: string
  FotoPerfiles?: string
}

export interface Doctor {
  DoctorID: number
  UsuarioID: number
  Nombre: string
  Apellido: string
  NumeroLicencia: string
  EspecialidadID: number
  JuntaVigilanciaID: number
  Bio?: string
  Experiencia?: number
  ConsultaFija: number
  DepartamentoID: number
  MunicipioID: number
  Direccion?: string
  CalificacionPromedio?: number
  TotalCalificaciones?: number
  EstadoValidacion: 'pendiente' | 'aprobado' | 'rechazado' | 'suspendido'
  FotoPerfiles?: string
}

export interface Administrador {
  AdminID: number
  UsuarioID: number
  Nombre: string
  Apellido: string
  Cargo: string
  DepartamentoArea?: string
  PermisosEspeciales?: string
}

// Location Types
export interface Departamento {
  DepartamentoID: number
  Nombre: string
  Codigo: string
  Activo: boolean
}

export interface Municipio {
  MunicipioID: number
  DepartamentoID: number
  Nombre: string
  Codigo: string
  Activo: boolean
}

// Medical Types
export interface Especialidad {
  EspecialidadID: number
  Nombre: string
  Descripcion?: string
  Activo: boolean
}

export interface JuntaVigilancia {
  JuntaVigilanciaID: number
  Codigo: string
  Nombre: string
  Activo: boolean
}

export interface Medicamento {
  MedicamentoID: number
  Nombre: string
  PrincipioActivo: string
  Dosis?: string
  Presentacion?: string
  Activo: boolean
}

export interface TipoExamen {
  TipoExamenID: number
  Nombre: string
  Descripcion?: string
  CostoPromedio?: number
  Activo: boolean
}

// Appointment Types
export interface Cita {
  CitaID: number
  DoctorID: number
  PacienteID: number
  FechaHora: Date
  Duracion: number
  Motivo?: string
  EstadoCita: 'programada' | 'en-progreso' | 'completada' | 'cancelada' | 'no-mostrado'
  Observaciones?: string
  ProximaFechaRecordatorio?: Date
  CostoConsulta: number
  MetodoPagoID?: number
  EstadoPago: 'pendiente' | 'completado' | 'cancelado'
  FechaCreacion: Date
  FechaActualizacion?: Date
}

// Rating Types
export interface Calificacion {
  CalificacionID: number
  CitaID: number
  DoctorID: number
  PacienteID: number
  Calificacion: number
  Comentario?: string
  FechaCalificacion: Date
}

// Message Types
export interface Mensaje {
  MensajeID: number
  Remitente: number
  Destinatario: number
  ConversacionID: number
  Contenido: string
  FechaEnvio: Date
  Leido: boolean
  FechaLeido?: Date
}

export interface Conversacion {
  ConversacionID: number
  Participante1ID: number
  Participante2ID: number
  AdminAsignadoID?: number
  TemaConversacion?: string
  FechaInicio: Date
  FechaFin?: Date
  EstadoConversacion: 'activa' | 'cerrada' | 'suspendida'
}

// Medical Record Types
export interface Expediente {
  ExpedienteID: number
  PacienteID: number
  CitaID: number
  Diagnostico?: string
  Receta?: string
  ProximaCita?: Date
  Observaciones?: string
  FechaRegistro: Date
}

// Payment Types
export interface Pago {
  PagoID: number
  CitaID: number
  Monto: number
  MetodoPago: string
  EstadoPago: 'pendiente' | 'completado' | 'cancelado' | 'reembolsado'
  FechaPago: Date
  ProvedorPago?: string
  IDTransaccion?: string
}

export interface MetodoPago {
  MetodoPagoID: number
  Nombre: string
  Descripcion?: string
  Activo: boolean
}

// Report Types
export interface Reporte {
  ReporteID: number
  ReportadoPorID: number
  ReportadoID: number
  TipoReporte: string
  Descripcion?: string
  Estado: 'pendiente' | 'revisado' | 'resuelto' | 'descartado'
  FechaReporte: Date
  AdminAsignadoID?: number
  Resolucion?: string
}

// Blog/Content Types
export interface BlogPost {
  PostID: number
  Titulo: string
  Contenido: string
  AutorID: number
  FechaPublicacion: Date
  FechaActualizacion?: Date
  Activo: boolean
  Categoría?: string
}

// Contact Form Types
export interface ContactoFormulario {
  ContactoID: number
  Nombre: string
  Email: string
  Telefono?: string
  Asunto: string
  Mensaje: string
  FechaEnvio: Date
  Revisado: boolean
  Respuesta?: string
  FechaRespuesta?: Date
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
  timestamp: Date
}

export interface PaginatedResponse<T> {
  success: boolean
  data: T[]
  pagination: {
    page: number
    pageSize: number
    total: number
    totalPages: number
  }
  timestamp: Date
}

// Auth Types
export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  token: string
  user: {
    id: number
    email: string
    type: 'paciente' | 'doctor' | 'admin'
    name: string
  }
}

export interface RegisterRequest {
  email: string
  password: string
  confirmPassword: string
  userType: 'paciente' | 'doctor'
  username?: string
  phone?: string
}
