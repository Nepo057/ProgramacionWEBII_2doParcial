-- Verificación de correo — nombres alineados con la tabla en español
-- Ejecutar en autopartes_db (phpMyAdmin). Si ya tienes columnas parecidas, ajusta o omite líneas.

-- Si añadiste antes email_verificado, renómbrala:
-- ALTER TABLE usuarios CHANGE email_verificado correo_verificado TINYINT(1) NOT NULL DEFAULT 0;

ALTER TABLE usuarios
  ADD COLUMN correo_verificado TINYINT(1) NOT NULL DEFAULT 0 AFTER rol,
  ADD COLUMN codigo_verificacion VARCHAR(255) NULL DEFAULT NULL AFTER correo_verificado,
  ADD COLUMN codigo_verificacion_expira DATETIME NULL DEFAULT NULL AFTER codigo_verificacion;

-- Cuentas antiguas: marcar correo ya verificado
UPDATE usuarios SET correo_verificado = 1;

-- Un hash bcrypt son ~60 caracteres: si codigo_verificacion quedó VARCHAR(10), corrige:
-- ALTER TABLE usuarios MODIFY COLUMN codigo_verificacion VARCHAR(255) NULL;
