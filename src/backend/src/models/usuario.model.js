const db = require('../config/db');

const normalizePassword = (value) => {
    if (value == null) return value;
    if (Buffer.isBuffer(value)) {
        return value.toString('utf8').trim();
    }
    return String(value).trim();
};

/** TINYINT/BIT/boolean/string desde MySQL → boolean */
const correoVerificadoFromDb = (v) => {
    if (v == null) return false;
    if (typeof v === 'boolean') return v;
    if (typeof v === 'number') return v === 1;
    if (typeof v === 'string') {
        const s = v.trim().toLowerCase();
        return s === '1' || s === 'true';
    }
    if (Buffer.isBuffer(v)) return v.length > 0 && v[0] === 1;
    return false;
};

/** Normaliza fila: correo_verificado (MySQL) → email_verificado (boolean) para el resto del backend */
const mapUserRow = (row) => {
    if (!row) return row;
    row.password = normalizePassword(row.password);
    row.email_verificado = correoVerificadoFromDb(row.correo_verificado);
    return row;
};

const findByEmail = (correo) => {
    return new Promise((resolve, reject) => {
        const sql =
            'SELECT id, nombre, apellido, correo, telefono, password, rol, correo_verificado, codigo_verificacion, codigo_verificacion_expira, creado_en ' +
            'FROM usuarios WHERE correo = ? LIMIT 1';
        db.query(sql, [correo], (err, rows) => {
            if (err) return reject(err);
            resolve(rows[0] ? mapUserRow(rows[0]) : null);
        });
    });
};

const findById = (id) => {
    return new Promise((resolve, reject) => {
        const sql =
            'SELECT id, nombre, apellido, correo, telefono, rol, correo_verificado, creado_en FROM usuarios WHERE id = ? LIMIT 1';
        db.query(sql, [id], (err, rows) => {
            if (err) return reject(err);
            resolve(rows[0] ? mapUserRow(rows[0]) : null);
        });
    });
};

const create = (user) => {
    return new Promise((resolve, reject) => {
        const sql = `
            INSERT INTO usuarios (
                nombre, apellido, correo, telefono, password, rol,
                correo_verificado, codigo_verificacion, codigo_verificacion_expira
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        const params = [
            user.nombre,
            user.apellido,
            user.correo,
            user.telefono || null,
            user.passwordHash,
            user.rol || 'usuario',
            user.emailVerificado ? 1 : 0,
            user.codigoVerificacion || null,
            user.codigoVerificacionExpira || null,
        ];
        db.query(sql, params, (err, result) => {
            if (err) return reject(err);
            resolve(result.insertId);
        });
    });
};

const deleteById = (id) => {
    return new Promise((resolve, reject) => {
        db.query('DELETE FROM usuarios WHERE id = ?', [id], (err, result) => {
            if (err) return reject(err);
            resolve(result.affectedRows);
        });
    });
};

const setVerificationCode = (id, codeHash, expiresAt) => {
    return new Promise((resolve, reject) => {
        const sql =
            'UPDATE usuarios SET codigo_verificacion = ?, codigo_verificacion_expira = ? WHERE id = ?';
        db.query(sql, [codeHash, expiresAt, id], (err) => {
            if (err) return reject(err);
            resolve();
        });
    });
};

const markEmailVerified = (id) => {
    return new Promise((resolve, reject) => {
        const sql =
            'UPDATE usuarios SET correo_verificado = 1, codigo_verificacion = NULL, codigo_verificacion_expira = NULL WHERE id = ?';
        db.query(sql, [id], (err) => {
            if (err) return reject(err);
            resolve();
        });
    });
};

module.exports = {
    findByEmail,
    findById,
    create,
    deleteById,
    setVerificationCode,
    markEmailVerified,
};
