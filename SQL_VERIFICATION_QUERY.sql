-- ============================================================================
-- QUERY DE VERIFICACIÓN DE USUARIO POR EMAIL
-- ============================================================================
-- Este script verifica si un usuario fue registrado correctamente en la BD
-- Trae toda la información del usuario con JOINs a todos los perfiles posibles
-- 
-- USO:
-- 1. Reemplaza 'paciente@email.com' con el email que quieres verificar
-- 2. Ejecuta el query en SQL Server Management Studio
-- 3. Revisa los resultados
--
-- EXPLICACIÓN DE RESULTADOS:
-- - Si tienes resultados: El usuario EXISTE en la BD
-- - Si no tienes resultados: El usuario NO EXISTE o se registró mal
-- ============================================================================

SELECT 
  -- Información base del usuario
  u.UsuarioID AS 'ID Usuario',
  u.Email AS 'Email',
  u.NombreUsuario AS 'Nombre de Usuario',
  u.TipoUsuario AS 'Tipo Usuario (paciente/doctor/admin)',
  u.EstadoUsuario AS 'Estado (activo/inactivo/bloqueado)',
  u.FechaRegistro AS 'Fecha Registro',
  u.Telefono AS 'Teléfono',
  
  -- Información de Rol
  r.RolID AS 'Rol ID',
  r.NombreRol AS 'Nombre Rol',
  
  -- Información si es Paciente
  p.PacienteID AS 'Paciente ID',
  p.Nombre AS 'Nombre Paciente',
  p.Apellido AS 'Apellido Paciente',
  p.NumeroExpediente AS 'Número Expediente',
  
  -- Información si es Doctor
  d.DoctorID AS 'Doctor ID',
  d.Nombre AS 'Nombre Doctor',
  d.Apellido AS 'Apellido Doctor',
  d.EstadoValidacion AS 'Estado Validación Doctor',
  d.NumeroLicencia AS 'Número Licencia',
  
  -- Información si es Administrador
  a.AdministradorID AS 'Admin ID',
  a.Nombre AS 'Nombre Admin',
  a.Apellido AS 'Apellido Admin'
  
FROM Usuarios u
LEFT JOIN Roles r ON u.RolID = r.RolID
LEFT JOIN Pacientes p ON u.UsuarioID = p.UsuarioID
LEFT JOIN Doctores d ON u.UsuarioID = d.UsuarioID
LEFT JOIN Administradores a ON u.UsuarioID = a.UsuarioID

WHERE u.Email = 'paciente@email.com'  -- <-- REEMPLAZA CON TU EMAIL
ORDER BY u.FechaRegistro DESC;

-- ============================================================================
-- EXPLICACIÓN DE CADA COLUMNA:
-- ============================================================================
-- ID Usuario: El número único del usuario en la tabla Usuarios
-- Email: El email con el que se registró
-- Nombre de Usuario: Username del usuario
-- Tipo Usuario: 'paciente', 'doctor' o 'admin'
-- Estado: 'activo', 'inactivo' o 'bloqueado'
-- Fecha Registro: Cuándo se registró (debe ser hoy o reciente)
-- Teléfono: Número telefónico registrado
-- 
-- Rol ID: ID del rol (si existe)
-- Nombre Rol: Descripción del rol
--
-- Paciente ID: Si es paciente, su ID en tabla Pacientes (NO NULL = es paciente)
-- Nombre Paciente: Nombre del paciente registrado
-- Apellido Paciente: Apellido del paciente
-- Número Expediente: Identificador único del expediente
--
-- Doctor ID: Si es doctor, su ID en tabla Doctores (NO NULL = es doctor)
-- Nombre Doctor: Nombre del doctor
-- Apellido Doctor: Apellido del doctor
-- Estado Validación: 'pendiente', 'aprobado' o 'rechazado'
-- Número Licencia: Licencia médica
--
-- Admin ID: Si es admin, su ID en tabla Administradores (NO NULL = es admin)
-- Nombre Admin: Nombre del admin
-- Apellido Admin: Apellido del admin
--
-- ============================================================================
-- EJEMPLO DE INTERPRETACIÓN DE RESULTADOS:
-- ============================================================================
--
-- CASO 1: Usuario es Paciente
-- Verás:
--   - UsuarioID: 123
--   - Email: paciente@email.com
--   - TipoUsuario: paciente
--   - PacienteID: 45 (NO NULL - confirma que es paciente)
--   - DoctorID: NULL (no es doctor)
--   - AdministradorID: NULL (no es admin)
-- CONCLUSIÓN: ✅ Paciente registrado correctamente
--
-- CASO 2: Usuario es Doctor
-- Verás:
--   - UsuarioID: 124
--   - Email: doctor@email.com
--   - TipoUsuario: doctor
--   - DoctorID: 67 (NO NULL - confirma que es doctor)
--   - EstadoValidacion: pendiente (está en revisión)
--   - PacienteID: NULL (no es paciente)
-- CONCLUSIÓN: ✅ Doctor registrado correctamente, pendiente validación
--
-- CASO 3: Usuario NO existe
-- Verás: 0 filas de resultados
-- CONCLUSIÓN: ❌ El usuario NO se registró o se registró con otro email
--
-- ============================================================================
-- VERIFICACIONES RÁPIDAS:
-- ============================================================================

-- Para contar cuántos usuarios se registraron hoy:
SELECT COUNT(*) AS 'Usuarios Registrados Hoy'
FROM Usuarios
WHERE CAST(FechaRegistro AS DATE) = CAST(GETDATE() AS DATE);

-- Para ver todos los usuarios recientemente registrados (últimas 24 horas):
SELECT 
  UsuarioID,
  Email,
  TipoUsuario,
  EstadoUsuario,
  FechaRegistro
FROM Usuarios
WHERE FechaRegistro >= DATEADD(HOUR, -24, GETDATE())
ORDER BY FechaRegistro DESC;

-- Para ver doctores pendientes de validación:
SELECT 
  u.UsuarioID,
  u.Email,
  d.DoctorID,
  d.Nombre,
  d.Apellido,
  d.EstadoValidacion,
  u.FechaRegistro
FROM Usuarios u
INNER JOIN Doctores d ON u.UsuarioID = d.UsuarioID
WHERE d.EstadoValidacion = 'pendiente'
ORDER BY u.FechaRegistro DESC;

-- Para contar pacientes vs doctores:
SELECT 
  TipoUsuario,
  COUNT(*) AS 'Total'
FROM Usuarios
GROUP BY TipoUsuario;

-- ============================================================================
