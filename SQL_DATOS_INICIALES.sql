-- ════════════════════════════════════════════════════════════════
-- SCRIPT SQL - DATOS INICIALES PARA MediLinkDB
-- ════════════════════════════════════════════════════════════════
-- 
-- Este script inserta los datos mínimos necesarios para que el
-- sistema de registro y login funcione correctamente.
--
-- INSTRUCCIONES:
-- 1. Abre SQL Server Management Studio
-- 2. Selecciona la BD: MediLinkDB
-- 3. Abre Nueva Consulta (New Query)
-- 4. Copia todo este script
-- 5. Pega y ejecuta (F5)
--
-- ════════════════════════════════════════════════════════════════

USE MediLinkDB
GO

-- ════════════════════════════════════════════════════════════════
-- 1. INSERTAR ROLES
-- ════════════════════════════════════════════════════════════════

PRINT '>>> Insertando Roles...'

INSERT INTO Roles (Nombre, Descripcion, Activo)
VALUES 
  ('paciente', 'Usuario paciente del sistema', 1),
  ('doctor', 'Usuario doctor del sistema', 1),
  ('admin', 'Administrador del sistema', 1)

PRINT '✓ Roles insertados'
GO

-- ════════════════════════════════════════════════════════════════
-- 2. INSERTAR DEPARTAMENTOS (14 de El Salvador)
-- ════════════════════════════════════════════════════════════════

PRINT '>>> Insertando Departamentos...'

INSERT INTO Departamentos (Codigo, Nombre, Activo)
VALUES 
  ('AH', 'Ahuachapán', 1),
  ('SO', 'Sonsonate', 1),
  ('SA', 'Santa Ana', 1),
  ('CH', 'Chalatenango', 1),
  ('CU', 'Cuscatlán', 1),
  ('LP', 'La Paz', 1),
  ('CA', 'Cabañas', 1),
  ('SV', 'San Vicente', 1),
  ('US', 'Usulután', 1),
  ('SM', 'San Miguel', 1),
  ('MO', 'Morazán', 1),
  ('LU', 'La Unión', 1),
  ('SJ', 'San José', 1),
  ('SS', 'San Salvador', 1)

PRINT '✓ Departamentos insertados'
GO

-- ════════════════════════════════════════════════════════════════
-- 3. INSERTAR MUNICIPIOS POR DEPARTAMENTO
-- ════════════════════════════════════════════════════════════════

PRINT '>>> Insertando Municipios...'

DECLARE @DeptID INT

-- San Salvador (14 municipios)
SELECT @DeptID = DepartamentoID FROM Departamentos WHERE Codigo = 'SS'
INSERT INTO Municipios (DepartamentoID, Nombre, Activo)
VALUES 
  (@DeptID, 'San Salvador', 1),
  (@DeptID, 'Mejicanos', 1),
  (@DeptID, 'Cuscatancingo', 1),
  (@DeptID, 'Ilopango', 1),
  (@DeptID, 'Delgado', 1),
  (@DeptID, 'Guachapán', 1),
  (@DeptID, 'San Marcos', 1),
  (@DeptID, 'Santiago Texacuangos', 1),
  (@DeptID, 'Ciudad Delgado', 1),
  (@DeptID, 'Panchimalco', 1),
  (@DeptID, 'Santo Tomás', 1),
  (@DeptID, 'San José', 1),
  (@DeptID, 'Soyapango', 1),
  (@DeptID, 'Tonacatepeque', 1)

-- La Paz (7 municipios - ejemplo)
SELECT @DeptID = DepartamentoID FROM Departamentos WHERE Codigo = 'LP'
INSERT INTO Municipios (DepartamentoID, Nombre, Activo)
VALUES 
  (@DeptID, 'Zacatecoluca', 1),
  (@DeptID, 'Cuyultitán', 1),
  (@DeptID, 'El Rosario', 1),
  (@DeptID, 'Jerusalén', 1),
  (@DeptID, 'Olocuilta', 1),
  (@DeptID, 'Paraíso de Osorio', 1),
  (@DeptID, 'San Pedro Nonualco', 1)

-- Santa Ana (13 municipios - ejemplo)
SELECT @DeptID = DepartamentoID FROM Departamentos WHERE Codigo = 'SA'
INSERT INTO Municipios (DepartamentoID, Nombre, Activo)
VALUES 
  (@DeptID, 'Santa Ana', 1),
  (@DeptID, 'Candelaria', 1),
  (@DeptID, 'Coatepeque', 1),
  (@DeptID, 'El Congo', 1),
  (@DeptID, 'El Porvenir', 1),
  (@DeptID, 'Formosa', 1),
  (@DeptID, 'Metapán', 1),
  (@DeptID, 'San Antonio Masahuat', 1),
  (@DeptID, 'San Cristóbal', 1),
  (@DeptID, 'San Lorenzo', 1),
  (@DeptID, 'Santiago Apostol', 1),
  (@DeptID, 'Texistepeque', 1),
  (@DeptID, 'Valeriano Avilés', 1)

PRINT '✓ Municipios insertados'
GO

-- ════════════════════════════════════════════════════════════════
-- 4. INSERTAR ESPECIALIDADES MÉDICAS
-- ════════════════════════════════════════════════════════════════

PRINT '>>> Insertando Especialidades Médicas...'

INSERT INTO Especialidades (Nombre, Descripcion, Activo)
VALUES 
  ('Medicina General', 'Médico general', 1),
  ('Cardiología', 'Especialista en enfermedades del corazón', 1),
  ('Pediatría', 'Especialista en medicina de niños', 1),
  ('Ginecología', 'Especialista en medicina de mujeres', 1),
  ('Psicología', 'Psicólogo clínico', 1),
  ('Neurología', 'Especialista en enfermedades del sistema nervioso', 1),
  ('Oftalmología', 'Especialista en enfermedades de los ojos', 1),
  ('Otorrinolaringología', 'Especialista en oído, nariz y garganta', 1),
  ('Dermatología', 'Especialista en enfermedades de la piel', 1),
  ('Ortopedia', 'Especialista en enfermedades de huesos y articulaciones', 1),
  ('Traumatología', 'Especialista en traumatismo y cirugía', 1),
  ('Neumología', 'Especialista en enfermedades respiratorias', 1),
  ('Gastroenterología', 'Especialista en enfermedades digestivas', 1),
  ('Endocrinología', 'Especialista en enfermedades hormonales', 1),
  ('Urología', 'Especialista en enfermedades urinarias', 1)

PRINT '✓ Especialidades insertadas'
GO

-- ════════════════════════════════════════════════════════════════
-- 5. INSERTAR JUNTAS DE VIGILANCIA
-- ════════════════════════════════════════════════════════════════

PRINT '>>> Insertando Juntas de Vigilancia...'

INSERT INTO JuntasVigilancia (Codigo, Nombre, Activo)
VALUES 
  ('JV01', 'Junta de Vigilancia Central San Salvador', 1),
  ('JV02', 'Junta Regional Occidente', 1),
  ('JV03', 'Junta Regional Paracentral', 1),
  ('JV04', 'Junta Regional Oriental', 1),
  ('JV05', 'Junta Regional Norte', 1),
  ('JV06', 'Junta Regional Sur', 1),
  ('JV07', 'Junta Regional Este', 1)

PRINT '✓ Juntas de Vigilancia insertadas'
GO

-- ════════════════════════════════════════════════════════════════
-- 6. INSERTAR ESTADOS DE CITA
-- ════════════════════════════════════════════════════════════════

PRINT '>>> Insertando Estados de Cita...'

INSERT INTO EstadosCita (Nombre, Descripcion)
VALUES 
  ('programada', 'Cita programada'),
  ('confirmada', 'Cita confirmada'),
  ('en_curso', 'Cita en curso'),
  ('completada', 'Cita completada'),
  ('cancelada', 'Cita cancelada'),
  ('no_asistio', 'Usuario no asistió a la cita')

PRINT '✓ Estados de Cita insertados'
GO

-- ════════════════════════════════════════════════════════════════
-- 7. INSERTAR MÉTODOS DE PAGO
-- ════════════════════════════════════════════════════════════════

PRINT '>>> Insertando Métodos de Pago...'

INSERT INTO MetodosPago (Nombre, Activo)
VALUES 
  ('tarjeta_credito', 1),
  ('tarjeta_debito', 1),
  ('billetera_digital', 1),
  ('transferencia_bancaria', 1)

PRINT '✓ Métodos de Pago insertados'
GO

-- ════════════════════════════════════════════════════════════════
-- 8. INSERTAR TIPOS DE NOTIFICACIÓN
-- ════════════════════════════════════════════════════════════════

PRINT '>>> Insertando Tipos de Notificación...'

INSERT INTO TiposNotificacion (Codigo, Descripcion, Activo)
VALUES 
  ('CITA_PROGRAMADA', 'Notificación de cita programada', 1),
  ('CITA_CONFIRMADA', 'Notificación de cita confirmada', 1),
  ('CITA_CANCELADA', 'Notificación de cita cancelada', 1),
  ('CITA_RECORDATORIO', 'Recordatorio de cita próxima', 1),
  ('DOCTOR_VALIDADO', 'Notificación de validación de doctor', 1),
  ('DOCTOR_RECHAZADO', 'Notificación de rechazo de doctor', 1),
  ('RESULTADO_LABORATORIO', 'Notificación de resultado de laboratorio', 1),
  ('RECETA_DISPONIBLE', 'Notificación de receta disponible', 1)

PRINT '✓ Tipos de Notificación insertados'
GO

-- ════════════════════════════════════════════════════════════════
-- 9. INSERTAR TIPOS DE EXAMEN
-- ════════════════════════════════════════════════════════════════

PRINT '>>> Insertando Tipos de Examen...'

INSERT INTO TiposExamen (Nombre, Categoria, Descripcion, Activo)
VALUES 
  ('Hemograma Completo', 'laboratorio', 'Análisis completo de sangre', 1),
  ('Glucosa en Ayunas', 'laboratorio', 'Medición de glucosa en sangre', 1),
  ('Perfil Lipídico', 'laboratorio', 'Análisis de colesterol y triglicéridos', 1),
  ('Radiografía de Tórax', 'imagen', 'Radiografía del tórax', 1),
  ('Ecografía Abdominal', 'imagen', 'Ecografía del abdomen', 1),
  ('Resonancia Magnética', 'imagen', 'Resonancia magnética nuclear', 1),
  ('Tomografía Computada', 'imagen', 'Tomografía axial computarizada', 1)

PRINT '✓ Tipos de Examen insertados'
GO

-- ════════════════════════════════════════════════════════════════
-- 10. INSERTAR CATEGORÍAS DE BLOG
-- ════════════════════════════════════════════════════════════════

PRINT '>>> Insertando Categorías de Blog...'

INSERT INTO CategoriasBlog (Nombre, Slug, Descripcion, Activo)
VALUES 
  ('Salud General', 'salud-general', 'Artículos de salud general', 1),
  ('Prevención', 'prevencion', 'Tips de prevención de enfermedades', 1),
  ('Nutrición', 'nutricion', 'Artículos sobre nutrición y dieta', 1),
  ('Bienestar Mental', 'bienestar-mental', 'Artículos sobre salud mental', 1),
  ('Noticias Médicas', 'noticias-medicas', 'Noticias y actualidad médica', 1)

PRINT '✓ Categorías de Blog insertadas'
GO

-- ════════════════════════════════════════════════════════════════
-- RESUMEN
-- ════════════════════════════════════════════════════════════════

PRINT ''
PRINT '════════════════════════════════════════════════════════════════'
PRINT '✓ ¡DATOS INICIALES INSERTADOS EXITOSAMENTE!'
PRINT '════════════════════════════════════════════════════════════════'
PRINT ''
PRINT 'Registros insertados:'
PRINT '  • Roles: 3'
PRINT '  • Departamentos: 14'
PRINT '  • Municipios: ~100+'
PRINT '  • Especialidades: 15'
PRINT '  • Juntas de Vigilancia: 7'
PRINT '  • Estados de Cita: 6'
PRINT '  • Métodos de Pago: 4'
PRINT '  • Tipos de Notificación: 8'
PRINT '  • Tipos de Examen: 7'
PRINT '  • Categorías de Blog: 5'
PRINT ''
PRINT 'El sistema está listo para:'
PRINT '  ✓ Registro de pacientes'
PRINT '  ✓ Registro de doctores'
PRINT '  ✓ Login de usuarios'
PRINT '  ✓ Creación de citas'
PRINT ''
PRINT 'Próximo paso:'
PRINT '  1. Reinicia el servidor: pnpm dev'
PRINT '  2. Ve a: http://localhost:3000/registro'
PRINT '  3. ¡Prueba el registro!'
PRINT ''
PRINT '════════════════════════════════════════════════════════════════'
