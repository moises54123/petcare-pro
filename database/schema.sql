-- =========================================================
-- PetCare Pro — Esquema de base de datos (MySQL / MariaDB)
-- Sistema Web de Gestión Centralizada para Centros
-- Veterinarios y Hospedaje de Mascotas — Grupo No. 1
-- =========================================================

CREATE DATABASE IF NOT EXISTS petcare_pro CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE petcare_pro;

SET FOREIGN_KEY_CHECKS = 0;

-- ---------- Configuración del centro ----------
CREATE TABLE IF NOT EXISTS settings (
  id            TINYINT PRIMARY KEY DEFAULT 1,
  clinica       VARCHAR(150) NOT NULL,
  direccion     VARCHAR(200),
  telefono      VARCHAR(40),
  rnc           VARCHAR(40),
  impuesto      DECIMAL(5,2) NOT NULL DEFAULT 18,
  moneda        VARCHAR(5)   NOT NULL DEFAULT '$',
  auto_whatsapp TINYINT(1)   NOT NULL DEFAULT 1,
  auto_sms      TINYINT(1)   NOT NULL DEFAULT 0,
  auto_email    TINYINT(1)   NOT NULL DEFAULT 1
) ENGINE=InnoDB;

-- ---------- Personal y usuarios ----------
CREATE TABLE IF NOT EXISTS staff (
  id           VARCHAR(40) PRIMARY KEY,
  nombre       VARCHAR(120) NOT NULL,
  rol          ENUM('admin','vet','hotel','recep') NOT NULL,
  cargo        VARCHAR(80),
  especialidad VARCHAR(120)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  username      VARCHAR(60)  NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  rol           ENUM('admin','vet','hotel','recep','cliente') NOT NULL,
  staff_id      VARCHAR(40) NULL,
  owner_id      VARCHAR(40) NULL,
  activo        TINYINT(1) NOT NULL DEFAULT 1,
  creado        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  ultimo_acceso DATETIME NULL,
  pregunta      VARCHAR(150) NULL,
  respuesta_hash VARCHAR(255) NULL,
  INDEX (staff_id), INDEX (owner_id)
) ENGINE=InnoDB;

-- ---------- CRM: propietarios y mascotas ----------
CREATE TABLE IF NOT EXISTS owners (
  id                VARCHAR(40) PRIMARY KEY,
  nombre            VARCHAR(120) NOT NULL,
  telefono          VARCHAR(40),
  email             VARCHAR(120),
  direccion         VARCHAR(200),
  documento         VARCHAR(40),
  emergencia_nombre VARCHAR(120),
  emergencia_tel    VARCHAR(40),
  preferencias      VARCHAR(255),
  alta              DATE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS pets (
  id         VARCHAR(40) PRIMARY KEY,
  owner_id   VARCHAR(40) NOT NULL,
  nombre     VARCHAR(80) NOT NULL,
  especie    VARCHAR(30) NOT NULL,
  raza       VARCHAR(80),
  sexo       VARCHAR(10),
  nacimiento DATE,
  peso       DECIMAL(6,2),
  alergias   VARCHAR(200),
  FOREIGN KEY (owner_id) REFERENCES owners(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS pet_alerts (
  id     INT AUTO_INCREMENT PRIMARY KEY,
  pet_id VARCHAR(40) NOT NULL,
  texto  VARCHAR(200) NOT NULL,
  FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------- Clínica ----------
CREATE TABLE IF NOT EXISTS records (
  id          VARCHAR(40) PRIMARY KEY,
  pet_id      VARCHAR(40) NOT NULL,
  fecha       DATE NOT NULL,
  tipo        ENUM('Consulta','Vacuna','Desparasitación','Cirugía','Laboratorio') NOT NULL,
  descripcion TEXT,
  vet_id      VARCHAR(40),
  vacuna      VARCHAR(80),
  proxima     DATE,
  peso        DECIMAL(6,2),
  FOREIGN KEY (pet_id) REFERENCES pets(id),
  FOREIGN KEY (vet_id) REFERENCES staff(id),
  INDEX (fecha)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS appointments (
  id     VARCHAR(40) PRIMARY KEY,
  pet_id VARCHAR(40) NOT NULL,
  fecha  DATE NOT NULL,
  hora   CHAR(5) NOT NULL,
  tipo   ENUM('Consulta','Revisión','Urgencia','Cirugía') NOT NULL,
  vet_id VARCHAR(40) NULL,
  motivo VARCHAR(255),
  estado ENUM('Solicitada','Programada','Atendida','Cancelada','No asistió') NOT NULL DEFAULT 'Programada',
  FOREIGN KEY (pet_id) REFERENCES pets(id),
  FOREIGN KEY (vet_id) REFERENCES staff(id),
  INDEX (fecha)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS prescriptions (
  id           VARCHAR(40) PRIMARY KEY,
  numero       INT NOT NULL UNIQUE,
  pet_id       VARCHAR(40) NOT NULL,
  vet_id       VARCHAR(40),
  fecha        DATE NOT NULL,
  indicaciones TEXT,
  FOREIGN KEY (pet_id) REFERENCES pets(id),
  FOREIGN KEY (vet_id) REFERENCES staff(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS prescription_items (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  prescription_id VARCHAR(40) NOT NULL,
  medicamento     VARCHAR(150) NOT NULL,
  dosis           VARCHAR(80),
  frecuencia      VARCHAR(80),
  duracion        VARCHAR(80),
  FOREIGN KEY (prescription_id) REFERENCES prescriptions(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------- Hospedaje ----------
CREATE TABLE IF NOT EXISTS rooms (
  id     VARCHAR(10) PRIMARY KEY,
  nombre VARCHAR(60) NOT NULL,
  tipo   ENUM('Canil','Habitación','Suite','Gatera') NOT NULL,
  estado ENUM('libre','ocupada','limpieza','mantenimiento') NOT NULL DEFAULT 'libre',
  precio DECIMAL(10,2) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS stays (
  id                 VARCHAR(40) PRIMARY KEY,
  pet_id             VARCHAR(40) NOT NULL,
  room_id            VARCHAR(10) NOT NULL,
  entrada            DATE NOT NULL,
  salida_prevista    DATE,
  salida             DATE,
  estado             ENUM('reservada','activa','finalizada','cancelada') NOT NULL,
  otras_pertenencias VARCHAR(255),
  salud_ingreso      VARCHAR(60),
  peso_ingreso       DECIMAL(6,2),
  obs_ingreso        TEXT,
  FOREIGN KEY (pet_id) REFERENCES pets(id),
  FOREIGN KEY (room_id) REFERENCES rooms(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS stay_belongings (
  id      INT AUTO_INCREMENT PRIMARY KEY,
  stay_id VARCHAR(40) NOT NULL,
  item    VARCHAR(120) NOT NULL,
  FOREIGN KEY (stay_id) REFERENCES stays(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS stay_log (
  id      VARCHAR(40) PRIMARY KEY,
  stay_id VARCHAR(40) NOT NULL,
  fecha   DATE NOT NULL,
  hora    CHAR(5) NOT NULL,
  tipo    VARCHAR(30) NOT NULL,
  nota    TEXT,
  usuario VARCHAR(40),
  foto    MEDIUMTEXT,
  FOREIGN KEY (stay_id) REFERENCES stays(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS occupancy_history (
  mes CHAR(7) PRIMARY KEY,
  pct TINYINT NOT NULL
) ENGINE=InnoDB;

-- ---------- Inventario y farmacia ----------
CREATE TABLE IF NOT EXISTS inventory (
  id        VARCHAR(40) PRIMARY KEY,
  nombre    VARCHAR(150) NOT NULL,
  categoria ENUM('Medicamento','Vacuna','Alimento','Insumo','Accesorio') NOT NULL,
  vacuna    VARCHAR(80),
  stock     INT NOT NULL DEFAULT 0,
  minimo    INT NOT NULL DEFAULT 0,
  unidad    VARCHAR(30),
  precio    DECIMAL(10,2) NOT NULL DEFAULT 0,
  lote      VARCHAR(40),
  vence     DATE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS movements (
  id       VARCHAR(40) PRIMARY KEY,
  item_id  VARCHAR(40) NOT NULL,
  fecha    DATE NOT NULL,
  tipo     ENUM('Entrada','Salida') NOT NULL,
  cantidad INT NOT NULL,
  motivo   VARCHAR(255),
  FOREIGN KEY (item_id) REFERENCES inventory(id)
) ENGINE=InnoDB;

-- ---------- Facturación ----------
CREATE TABLE IF NOT EXISTS charges (
  id          VARCHAR(40) PRIMARY KEY,
  owner_id    VARCHAR(40) NOT NULL,
  fecha       DATE NOT NULL,
  area        ENUM('Veterinaria','Hospedaje','Productos','Servicios') NOT NULL,
  descripcion VARCHAR(255),
  monto       DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (owner_id) REFERENCES owners(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS invoices (
  id          VARCHAR(40) PRIMARY KEY,
  numero      INT NOT NULL UNIQUE,
  owner_id    VARCHAR(40) NOT NULL,
  fecha       DATE NOT NULL,
  subtotal    DECIMAL(10,2) NOT NULL,
  impuesto    DECIMAL(10,2) NOT NULL,
  total       DECIMAL(10,2) NOT NULL,
  cambio      DECIMAL(10,2) NOT NULL DEFAULT 0,
  comprobante VARCHAR(40),
  documento   VARCHAR(40),
  FOREIGN KEY (owner_id) REFERENCES owners(id),
  INDEX (fecha)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS invoice_items (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  invoice_id  VARCHAR(40) NOT NULL,
  area        ENUM('Veterinaria','Hospedaje','Productos','Servicios') NOT NULL,
  descripcion VARCHAR(255),
  monto       DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS invoice_payments (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  invoice_id VARCHAR(40) NOT NULL,
  metodo     ENUM('Efectivo','Tarjeta','Transferencia','Pago en línea') NOT NULL,
  monto      DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------- Comunicación ----------
CREATE TABLE IF NOT EXISTS notifications (
  id       VARCHAR(40) PRIMARY KEY,
  clave    VARCHAR(120),
  fecha    DATE NOT NULL,
  hora     CHAR(5),
  canal    VARCHAR(20) NOT NULL,
  owner_id VARCHAR(40),
  tipo     VARCHAR(60),
  mensaje  TEXT,
  INDEX (clave)
) ENGINE=InnoDB;

SET FOREIGN_KEY_CHECKS = 1;
