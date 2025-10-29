-- Creación de la base de datos si no existe
CREATE DATABASE IF NOT EXISTS creditos_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE creditos_db;

-- Tabla para gestionar los usuarios del sistema
CREATE TABLE usuarios (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    nombre_completo VARCHAR(30) NOT NULL,
    email VARCHAR(30) NOT NULL UNIQUE,
    password_hash VARCHAR(30) NOT NULL,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tablas "Catálogo" para poblar los selectores dinámicamente

CREATE TABLE cat_actividades (
    id_actividad INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE cat_tipos_ingreso (
    id_tipo_ingreso INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE cat_frecuencias (
    id_frecuencia INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(30) NOT NULL UNIQUE
);

CREATE TABLE cat_periodos (
    id_periodo INT AUTO_INCREMENT PRIMARY KEY,
    codigo VARCHAR(30) NOT NULL UNIQUE,
    descripcion VARCHAR(30),
    interes_decimal DECIMAL(5, 4) NOT NULL,
    numero_cuotas INT NOT NULL
);

CREATE TABLE cat_entidades (
    id_entidad INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE,
    tipo ENUM('FINANCIERA', 'BANCARIA') NOT NULL
);

-- Tabla principal para guardar cada evaluación
CREATE TABLE evaluaciones (
    id_evaluacion INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    nombre_solicitante VARCHAR(30) NOT NULL,
    dni VARCHAR(8) NULL,
    direccion VARCHAR(50) NULL,
    celular VARCHAR(9) NULL,
    id_grado_instruccion INT NULL,
    id_sexo INT NULL,
    id_actividad INT NOT NULL,
    id_frecuencia INT NOT NULL,
    id_periodo INT NOT NULL,
    monto_solicitado DECIMAL(10, 2) NOT NULL,
    fecha_evaluacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    -- Campos de escenarios de ventas
    venta_baja DECIMAL(10, 2),
    venta_media DECIMAL(10, 2),
    venta_alta DECIMAL(10, 2),
    peso_baja DECIMAL(5, 4),
    peso_media DECIMAL(5, 4),
    peso_alta DECIMAL(5, 4),
    porc_merma DECIMAL(5, 4),
    porc_reposicion_escenario DECIMAL(5, 4),
    dias_activos INT,

    -- Campos de ingresos y costos
    otros_ingresos_diarios DECIMAL(10, 2),
    sueldo_mensual_neto DECIMAL(10, 2),
    porc_reposicion_manual DECIMAL(5, 4),

    -- Campos de gastos familiares (mensuales)
    gasto_canasta DECIMAL(10, 2),
    gasto_alquiler DECIMAL(10, 2),
    gasto_agua DECIMAL(10, 2),
    gasto_luz DECIMAL(10, 2),
    gasto_internet DECIMAL(10, 2),
    gasto_salud DECIMAL(10, 2),
    gasto_gas DECIMAL(10, 2),
    gasto_ahorro DECIMAL(10, 2),
    porc_imprevistos DECIMAL(5, 4),

    -- Resultados calculados (se guardan para el historial)
    cuota_calculada DECIMAL(10, 2),
    excedente_diario DECIMAL(10, 2),
    condicion_resultado VARCHAR(30),
    monto_propuesto DECIMAL(10, 2),
    
    prediccion_ia INT NULL COMMENT 'Predicción del modelo IA (1=Aprobado, 0=Rechazado)',
    confianza_ia DOUBLE NULL COMMENT 'Confianza del modelo en la predicción (0.0 a 1.0)',
    etiqueta_ia VARCHAR(50) NULL COMMENT 'Etiqueta legible de la predicción (APROBADO/RECHAZADO)',

    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario),
    FOREIGN KEY (id_actividad) REFERENCES cat_actividades(id_actividad),
    FOREIGN KEY (id_frecuencia) REFERENCES cat_frecuencias(id_frecuencia),
    FOREIGN KEY (id_periodo) REFERENCES cat_periodos(id_periodo)
);

-- Tabla para guardar las deudas asociadas a una evaluación
CREATE TABLE deudas_evaluacion (
    id_deuda INT AUTO_INCREMENT PRIMARY KEY,
    id_evaluacion INT NOT NULL,
    id_entidad INT NOT NULL,
    monto_deuda DECIMAL(10, 2) NOT NULL,
    id_frecuencia INT NOT NULL,
    numero_cuotas INT NOT NULL,

    FOREIGN KEY (id_evaluacion) REFERENCES evaluaciones(id_evaluacion) ON DELETE CASCADE,
    FOREIGN KEY (id_entidad) REFERENCES cat_entidades(id_entidad),
    FOREIGN KEY (id_frecuencia) REFERENCES cat_frecuencias(id_frecuencia)
);

-- Tabla para guardar los ingresos/ventas asociados a una evaluación
CREATE TABLE ventas_ingresos_evaluacion (
    id_venta_ingreso INT AUTO_INCREMENT PRIMARY KEY,
    id_evaluacion INT NOT NULL,
    descripcion VARCHAR(50) NOT NULL,
    id_tipo_ingreso INT NOT NULL,
    id_frecuencia INT NOT NULL,
    numero_dias INT NOT NULL,
    monto_venta DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (id_evaluacion) REFERENCES evaluaciones(id_evaluacion) ON DELETE CASCADE,
    FOREIGN KEY (id_tipo_ingreso) REFERENCES cat_tipos_ingreso(id_tipo_ingreso),
    FOREIGN KEY (id_frecuencia) REFERENCES cat_frecuencias(id_frecuencia)
);

-- --- INSERCIÓN DE DATOS INICIALES (CATÁLOGOS) ---

INSERT INTO cat_actividades (nombre) VALUES ('TRANSPORTE'), ('COMERCIO'), ('SERVICIO');

INSERT INTO cat_tipos_ingreso (nombre) VALUES
('VENTA DE COMIDA'), ('VENTA DE ABARROTES'), ('VENTA AMBULATORIA'),
('VENTA DE PRENDAS DE VESTIR'), ('VENTA DE MATERIALES DE CONSTRUCCION'),
('TRANSPORTE DE PASAJEROS - MOTOTAXI'), ('TRANSPORTE DE PASAJEROS - AUTO'),
('TRANSPORTE DE PASAJEROS - COMBI'), ('TRANSPORTE DE CARGA - CARGUERO'),
('TRANSPORTE DE CARGA - CAMIONETA'), ('TRANSPORTE DE CARGA - CAMION'),
('SERVICIOS PROFESIONALES'), ('SERVICIOS TECNICOS'), ('SERVICIOS ELECTRONICOS'),
('SERVICIOS DE ESTILISTAS'), ('OTRAS VENTAS EN LOCAL'), ('OTRAS ACTIVIDADES COMERCIALES');

INSERT INTO cat_frecuencias (nombre) VALUES ('DIARIO'), ('SEMANAL'), ('QUINCENAL');

INSERT INTO cat_periodos (codigo, descripcion, interes_decimal, numero_cuotas) VALUES
('S2', '2 Semanas', 0.06, 2), ('S4', '4 Semanas', 0.10, 4),
('S6', '6 Semanas', 0.15, 6), ('S8', '8 Semanas', 0.20, 8),
('S10', '10 Semanas', 0.25, 10), ('S12', '12 Semanas', 0.30, 12),
('D15', '15 Días', 0.06, 15), ('D30', '30 Días', 0.10, 30),
('D45', '45 Días', 0.15, 45), ('D60', '60 Días', 0.20, 60),
('D75', '75 Días', 0.25, 75), ('D90', '90 Días', 0.30, 90),
('D13', '13 Días', 0.05, 13), ('D26', '26 Días', 0.08, 26),
('D39', '39 Días', 0.12, 39), ('D52', '52 Días', 0.16, 52),
('Q1', '1 Quincena', 0.06, 1), ('Q2', '2 Quincenas', 0.10, 2),
('Q3', '3 Quincenas', 0.15, 3), ('Q4', '4 Quincenas', 0.20, 4);

INSERT INTO cat_entidades (nombre, tipo) VALUES
('CRECER', 'FINANCIERA'), ('LIBERTAD FINANCIERA', 'FINANCIERA'), ('OPORTUNIDADES', 'FINANCIERA'),
('CREDISOLUCION', 'FINANCIERA'), ('CREDISOPORTE', 'FINANCIERA'), ('CREDIMAR', 'FINANCIERA'),
('CREDIMPULSO', 'FINANCIERA'), ('OK CREDITOS', 'FINANCIERA'), ('CREDISATIPO', 'FINANCIERA'),
('ANDRELI', 'FINANCIERA'), ('PROGRESANDO', 'FINANCIERA'), ('HATARI', 'FINANCIERA'),
('CREDICONTIGO', 'FINANCIERA'), ('CREDIAPOYO Y PROGRESO', 'FINANCIERA');

INSERT INTO cat_entidades (nombre, tipo) VALUES
('CAJA HUANCAYO', 'BANCARIA'), ('CAJA CUSCO', 'BANCARIA'), ('MI BANCO', 'BANCARIA'),
('CAJA PIURA', 'BANCARIA'), ('CAPAQ - UNIVERSAL', 'BANCARIA'), ('LOS ANDES', 'BANCARIA'),
('CONFIANZA', 'BANCARIA'), ('RAIZ', 'BANCARIA'), ('BCP', 'BANCARIA'),
('CONTINENTAL', 'BANCARIA'), ('EFECTIBA', 'BANCARIA'), ('CREDISCOTIA', 'BANCARIA'),
('FALABELLA', 'BANCARIA');

CREATE TABLE IF NOT EXISTS cat_grados_instruccion (
  id_grado_instruccion INT NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(50) NOT NULL,
  PRIMARY KEY (id_grado_instruccion)
) ENGINE = InnoDB;

INSERT INTO cat_grados_instruccion (id_grado_instruccion, nombre) VALUES
(1, 'Sin estudios'),
(2, 'Inicial'),
(3, 'Primaria incompleta'),
(4, 'Primaria completa'),
(5, 'Secundaria incompleta'),
(6, 'Secundaria completa'),
(7, 'Técnico incompleto'),
(8, 'Técnico completo'),
(9, 'Superior universitario incompleto'),
(10, 'Superior universitario completo'),
(11, 'Postgrado');

CREATE TABLE IF NOT EXISTS cat_sexos (
  id_sexo INT NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(30) NOT NULL,
  PRIMARY KEY (id_sexo)
) ENGINE = InnoDB;

INSERT INTO cat_sexos (id_sexo, nombre) VALUES
(1, 'Masculino'),
(2, 'Femenino');

ALTER TABLE evaluaciones
ADD INDEX fk_evaluaciones_grado_instruccion_idx (id_grado_instruccion ASC) VISIBLE,
ADD INDEX fk_evaluaciones_sexo_idx (id_sexo ASC) VISIBLE;

ALTER TABLE evaluaciones
ADD CONSTRAINT fk_evaluaciones_grado_instruccion
  FOREIGN KEY (id_grado_instruccion)
  REFERENCES cat_grados_instruccion (id_grado_instruccion)
  ON DELETE NO ACTION
  ON UPDATE NO ACTION,
ADD CONSTRAINT fk_evaluaciones_sexo
  FOREIGN KEY (id_sexo)
  REFERENCES cat_sexos (id_sexo)
  ON DELETE NO ACTION
  ON UPDATE NO ACTION;
