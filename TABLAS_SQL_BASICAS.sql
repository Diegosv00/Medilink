-- ==========================================
-- SCRIPT DE CREACIÓN DE TABLAS BÁSICAS
-- PARA MEDILINK - SISTEMA DE TELEMEDICINA
-- ==========================================

-- Primero, verificar si las tablas existen y eliminarlas para empezar limpio
IF OBJECT_ID('Usuarios', 'U') IS NOT NULL DROP TABLE Usuarios;
IF OBJECT_ID('Pacientes', 'U') IS NOT NULL DROP TABLE Pacientes;
IF OBJECT_ID('Doctores', 'U') IS NOT NULL DROP TABLE Doctores;
IF OBJECT_ID('Departamentos', 'U') IS NOT NULL DROP TABLE Departamentos;
IF OBJECT_ID('Municipios', 'U') IS NOT NULL DROP TABLE Municipios;
IF OBJECT_ID('Especialidades', 'U') IS NOT NULL DROP TABLE Especialidades;

-- ==========================================
-- 1. TABLA DEPARTAMENTOS (El Salvador)
-- ==========================================
CREATE TABLE Departamentos (
    DepartamentoID INT PRIMARY KEY IDENTITY(1,1),
    Nombre NVARCHAR(100) NOT NULL UNIQUE,
    Codigo NVARCHAR(10),
    FechaCreacion DATETIME2 DEFAULT GETDATE()
);

-- Insertar departamentos de El Salvador
INSERT INTO Departamentos (Nombre, Codigo) VALUES
('Ahuachapán', 'AH'),
('Santa Ana', 'SA'),
('Sonsonate', 'SO'),
('Chalatenango', 'CH'),
('La Libertad', 'LL'),
('Cuscatlán', 'CU'),
('San Salvador', 'SS'),
('La Paz', 'LP'),
('Cabañas', 'CB'),
('San Vicente', 'SV'),
('Usulután', 'US'),
('Morazán', 'MO'),
('La Unión', 'LU');

-- ==========================================
-- 2. TABLA MUNICIPIOS (El Salvador)
-- ==========================================
CREATE TABLE Municipios (
    MunicipioID INT PRIMARY KEY IDENTITY(1,1),
    DepartamentoID INT NOT NULL,
    Nombre NVARCHAR(100) NOT NULL,
    Codigo NVARCHAR(10),
    FechaCreacion DATETIME2 DEFAULT GETDATE(),
    FOREIGN KEY (DepartamentoID) REFERENCES Departamentos(DepartamentoID),
    UNIQUE(DepartamentoID, Nombre)
);

-- Insertar municipios (ejemplos para San Salvador)
-- Para completar, ver archivo MUNICIPIOS_EL_SALVADOR.sql
INSERT INTO Municipios (DepartamentoID, Nombre, Codigo) VALUES
-- San Salvador (7)
(7, 'San Salvador', 'SAN'),
(7, 'Cuscatlán', 'CUS'),
(7, 'Ilopango', 'ILO'),
(7, 'Mejicanos', 'MEJ'),
(7, 'Ciudad Delgado', 'CID'),
-- La Libertad (5)
(5, 'Santa Tecla', 'STE'),
(5, 'Antiguo Cuscatlán', 'ANG'),
(5, 'La Libertad', 'LAL');

-- ==========================================
-- 3. TABLA ESPECIALIDADES MÉDICAS
-- ==========================================
CREATE TABLE Especialidades (
    EspecialidadID INT PRIMARY KEY IDENTITY(1,1),
    Nombre NVARCHAR(100) NOT NULL UNIQUE,
    Descripcion NVARCHAR(500),
    Icono NVARCHAR(50),
    FechaCreacion DATETIME2 DEFAULT GETDATE()
);

-- Insertar especialidades
INSERT INTO Especialidades (Nombre, Descripcion, Icono) VALUES
('Cardiología', 'Especialista en enfermedades del corazón', '❤️'),
('Pediatría', 'Médico especialista en niños', '👶'),
('Dermatología', 'Especialista en enfermedades de la piel', '🩹'),
('Neurología', 'Especialista en enfermedades del sistema nervioso', '🧠'),
('Psicología', 'Profesional de la salud mental', '🧠'),
('Medicina General', 'Médico general', '👨‍⚕️'),
('Oftalmología', 'Especialista en enfermedades de los ojos', '👁️'),
('Urología', 'Especialista del sistema urinario', '🏥'),
('Ginecología', 'Especialista en salud reproductiva femenina', '👩‍⚕️'),
('Cirugía', 'Especialista en procedimientos quirúrgicos', '🔪');

-- ==========================================
-- 4. TABLA USUARIOS (Base para toda la app)
-- ==========================================
CREATE TABLE Usuarios (
    UsuarioID INT PRIMARY KEY IDENTITY(1,1),
    Email NVARCHAR(100) NOT NULL UNIQUE,
    Contraseña NVARCHAR(255) NOT NULL, -- Contraseña hasheada con bcrypt
    NombreUsuario NVARCHAR(100) NOT NULL,
    TipoUsuarioID INT NOT NULL, -- 1=Paciente, 2=Doctor, 3=Admin
    Estado NVARCHAR(20) DEFAULT 'activo', -- activo, inactivo, bloqueado, suspendido
    FechaRegistro DATETIME2 DEFAULT GETDATE(),
    FechaUltimoLogin DATETIME2,
    FechaActualizacion DATETIME2,
    Strikes INT DEFAULT 0 -- Para sistema de reportes
);

-- Crear índice para búsquedas rápidas por email
CREATE INDEX IX_Usuarios_Email ON Usuarios(Email);

-- ==========================================
-- 5. TABLA PACIENTES
-- ==========================================
CREATE TABLE Pacientes (
    PacienteID INT PRIMARY KEY IDENTITY(1,1),
    UsuarioID INT NOT NULL UNIQUE,
    Nombre NVARCHAR(100) NOT NULL,
    Apellido NVARCHAR(100),
    Telefono NVARCHAR(20),
    FechaNacimiento DATE,
    Genero NVARCHAR(20), -- M, F, Otro
    DepartamentoID INT,
    MunicipioID INT,
    Direccion NVARCHAR(500),
    NumeroExpediente NVARCHAR(50) UNIQUE,
    FechaRegistro DATETIME2 DEFAULT GETDATE(),
    FechaActualizacion DATETIME2,
    FOREIGN KEY (UsuarioID) REFERENCES Usuarios(UsuarioID),
    FOREIGN KEY (DepartamentoID) REFERENCES Departamentos(DepartamentoID),
    FOREIGN KEY (MunicipioID) REFERENCES Municipios(MunicipioID)
);

-- ==========================================
-- 6. TABLA DOCTORES
-- ==========================================
CREATE TABLE Doctores (
    DoctorID INT PRIMARY KEY IDENTITY(1,1),
    UsuarioID INT NOT NULL UNIQUE,
    Nombre NVARCHAR(100) NOT NULL,
    Apellido NVARCHAR(100),
    Telefono NVARCHAR(20),
    FechaNacimiento DATE,
    Genero NVARCHAR(20),
    DepartamentoID INT,
    MunicipioID INT,
    Profesion NVARCHAR(100),
    NumeroJunta NVARCHAR(50),
    JuntaID INT,
    EspecialidadID INT NOT NULL,
    ConsultaFija DECIMAL(10, 2) DEFAULT 50.00,
    NumeroLicencia NVARCHAR(100),
    Estado NVARCHAR(20) DEFAULT 'pendiente', -- pendiente, validado, rechazado, suspendido
    FechaRegistro DATETIME2 DEFAULT GETDATE(),
    FechaValidacion DATETIME2,
    FechaActualizacion DATETIME2,
    CalificacionPromedio DECIMAL(3, 2) DEFAULT 0,
    TotalCalificaciones INT DEFAULT 0,
    FOREIGN KEY (UsuarioID) REFERENCES Usuarios(UsuarioID),
    FOREIGN KEY (DepartamentoID) REFERENCES Departamentos(DepartamentoID),
    FOREIGN KEY (MunicipioID) REFERENCES Municipios(MunicipioID),
    FOREIGN KEY (EspecialidadID) REFERENCES Especialidades(EspecialidadID)
);

-- Crear índice para búsquedas de doctores
CREATE INDEX IX_Doctores_EspecialidadID ON Doctores(EspecialidadID);
CREATE INDEX IX_Doctores_Estado ON Doctores(Estado);
CREATE INDEX IX_Doctores_DepartamentoID ON Doctores(DepartamentoID);

-- ==========================================
-- ÍNDICES ADICIONALES
-- ==========================================

-- Índice para búsquedas de pacientes por departamento
CREATE INDEX IX_Pacientes_DepartamentoID ON Pacientes(DepartamentoID);

-- Índice para búsquedas de pacientes por usuario
CREATE INDEX IX_Pacientes_UsuarioID ON Pacientes(UsuarioID);

-- Índice para búsquedas de doctores por usuario
CREATE INDEX IX_Doctores_UsuarioID ON Doctores(UsuarioID);

-- ==========================================
-- VERIFICACIÓN FINAL
-- ==========================================

PRINT '✅ Tablas creadas exitosamente';
PRINT 'Tablas disponibles:';
PRINT '- Departamentos';
PRINT '- Municipios';
PRINT '- Especialidades';
PRINT '- Usuarios';
PRINT '- Pacientes';
PRINT '- Doctores';
PRINT '';
PRINT 'Total de departamentos: ' + CAST(COUNT(*) AS NVARCHAR(10)) 
  FROM Departamentos;
