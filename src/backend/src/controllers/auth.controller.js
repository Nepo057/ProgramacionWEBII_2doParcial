const bcrypt = require('bcryptjs');
const usuarioModel = require('../models/usuario.model');
const { signToken } = require('../middlewares/auth.middleware');
const emailService = require('../service/email.service');

const sanitizeUser = (user) => ({
    id: user.id,
    nombre: user.nombre,
    apellido: user.apellido,
    correo: user.correo,
    telefono: user.telefono,
    rol: user.rol,
});

function generateVerificationCode() {
    return String(Math.floor(100000 + Math.random() * 900000));
}

function verificationExpiresAt() {
    const d = new Date();
    d.setMinutes(d.getMinutes() + 15);
    return d;
}

/**
 * Compara contraseña en texto plano con hash almacenado.
 */
async function comparePassword(plain, storedHash) {
    let hash = storedHash;
    if (Buffer.isBuffer(hash)) {
        hash = hash.toString('utf8');
    }
    hash = String(hash || '').trim();
    if (!hash) return false;

    const pwd = String(plain);
    if (await bcrypt.compare(pwd, hash)) return true;

    if (hash.startsWith('$2y$')) {
        const as2a = hash.replace(/^\$2y\$/, '$2a$');
        if (await bcrypt.compare(pwd, as2a)) return true;
    }

    return false;
}

/** Código en BD puede ser bcrypt ($2…) o texto plano legado (6 dígitos). */
async function verificationCodeMatches(plain, stored) {
    const s = String(stored || '').trim();
    if (!s) return false;
    if (s.startsWith('$2')) {
        return comparePassword(String(plain).trim(), s);
    }
    return s === String(plain).trim();
}

function isVerificationExpired(user) {
    const expira = user.codigo_verificacion_expira ? new Date(user.codigo_verificacion_expira) : null;
    return (
        !expira ||
        Number.isNaN(expira.getTime()) ||
        new Date() > expira
    );
}

const register = async (req, res) => {
    try {
        const { nombre, apellido, correo, telefono, password } = req.body || {};

        if (!nombre || !apellido || !correo || !password) {
            return res.status(400).json({
                error: 'Nombre, apellido, correo y contraseña son obligatorios',
            });
        }

        if (String(password).length < 6) {
            return res.status(400).json({
                error: 'La contraseña debe tener al menos 6 caracteres',
            });
        }

        const correoNorm = String(correo).trim().toLowerCase();
        const existing = await usuarioModel.findByEmail(correoNorm);
        if (existing) {
            if (existing.email_verificado) {
                return res.status(409).json({ error: 'Ya existe una cuenta con ese correo' });
            }
            if (isVerificationExpired(existing)) {
                await usuarioModel.deleteById(existing.id);
            } else {
                return res.status(409).json({
                    error:
                        'Ya hay un registro pendiente con ese correo. Revisa tu bandeja o usa «Reenviar código».',
                });
            }
        }

        const passwordHash = await bcrypt.hash(String(password), 10);
        const code = generateVerificationCode();
        const codeHash = await bcrypt.hash(code, 10);
        const expira = verificationExpiresAt();

        const id = await usuarioModel.create({
            nombre: String(nombre).trim(),
            apellido: String(apellido).trim(),
            correo: correoNorm,
            telefono: telefono ? String(telefono).trim() : null,
            passwordHash,
            rol: 'usuario',
            emailVerificado: false,
            codigoVerificacion: codeHash,
            codigoVerificacionExpira: expira,
        });

        try {
            await emailService.sendVerificationCodeEmail({
                to: correoNorm,
                nombre: String(nombre).trim(),
                code,
            });
        } catch (mailErr) {
            console.error('Error enviando código de verificación:', mailErr.message);
            await usuarioModel.deleteById(id);
            return res.status(500).json({
                error:
                    'No se pudo enviar el correo de verificación. Revisa SMTP_USER, SMTP_PASS y firewall en .env',
                detalle: mailErr.message,
            });
        }

        res.status(201).json({
            needsVerification: true,
            correo: correoNorm,
            message: 'Te enviamos un código de 6 dígitos. Revisa tu bandeja (y spam).',
        });
    } catch (err) {
        console.error('Error en register:', err.message);
        if (String(err.message || '').includes('Unknown column')) {
            return res.status(500).json({
                error:
                    'Revisa columnas en usuarios: correo_verificado, codigo_verificacion (VARCHAR 255), codigo_verificacion_expira. Ver migrations/001_email_verificacion.sql',
                detalle: err.message,
            });
        }
        res.status(500).json({ error: 'No se pudo registrar el usuario', detalle: err.message });
    }
};

const verifyEmail = async (req, res) => {
    try {
        const { correo, codigo } = req.body || {};
        const correoNorm = correo ? String(correo).trim().toLowerCase() : '';
        const codigoNorm = codigo != null ? String(codigo).trim() : '';

        if (!correoNorm || !codigoNorm) {
            return res.status(400).json({ error: 'Correo y código son obligatorios' });
        }

        const user = await usuarioModel.findByEmail(correoNorm);
        if (!user) {
            return res.status(404).json({ error: 'No encontramos esa cuenta' });
        }

        if (user.email_verificado) {
            return res.status(400).json({ error: 'Este correo ya está verificado. Inicia sesión.' });
        }

        if (isVerificationExpired(user)) {
            await usuarioModel.deleteById(user.id);
            return res.status(400).json({
                error:
                    'El código expiró. Se eliminó la cuenta no verificada; puedes registrarte de nuevo con el mismo correo.',
                code: 'VERIFICATION_EXPIRED_ACCOUNT_REMOVED',
            });
        }

        const stored = user.codigo_verificacion;
        if (!(await verificationCodeMatches(codigoNorm, stored))) {
            return res.status(400).json({ error: 'Código incorrecto' });
        }

        await usuarioModel.markEmailVerified(user.id);
        const fresh = await usuarioModel.findById(user.id);
        const token = signToken({ sub: fresh.id, correo: fresh.correo, rol: fresh.rol });

        res.json({ token, user: sanitizeUser(fresh) });
    } catch (err) {
        console.error('Error en verifyEmail:', err.message);
        res.status(500).json({ error: 'No se pudo verificar el correo', detalle: err.message });
    }
};

const resendVerification = async (req, res) => {
    try {
        const { correo } = req.body || {};
        const correoNorm = correo ? String(correo).trim().toLowerCase() : '';

        if (!correoNorm) {
            console.warn('[resend-verification] Cuerpo sin correo:', req.body);
            return res.status(400).json({
                error: 'Correo obligatorio',
                code: 'MISSING_CORREO',
            });
        }

        const user = await usuarioModel.findByEmail(correoNorm);
        if (!user) {
            return res.status(404).json({ error: 'No encontramos esa cuenta', code: 'USER_NOT_FOUND' });
        }

        if (user.email_verificado) {
            return res.status(400).json({
                error: 'Este correo ya está verificado. Prueba iniciar sesión.',
                code: 'ALREADY_VERIFIED',
            });
        }

        const code = generateVerificationCode();
        const codeHash = await bcrypt.hash(code, 10);
        const expira = verificationExpiresAt();
        await usuarioModel.setVerificationCode(user.id, codeHash, expira);

        try {
            await emailService.sendVerificationCodeEmail({
                to: correoNorm,
                nombre: user.nombre,
                code,
            });
        } catch (mailErr) {
            console.error('Error reenviando código:', mailErr.message);
            return res.status(500).json({
                error: 'No se pudo enviar el correo. Revisa la configuración SMTP.',
                detalle: mailErr.message,
            });
        }

        res.json({ ok: true, message: 'Código reenviado' });
    } catch (err) {
        console.error('Error en resendVerification:', err.message);
        res.status(500).json({ error: 'No se pudo reenviar el código', detalle: err.message });
    }
};

const login = async (req, res) => {
    try {
        const { correo, password } = req.body || {};

        if (!correo || !password) {
            return res.status(400).json({ error: 'Correo y contraseña son obligatorios' });
        }

        const user = await usuarioModel.findByEmail(String(correo).trim().toLowerCase());
        if (!user) {
            return res.status(401).json({ error: 'Credenciales inválidas' });
        }

        const ok = await comparePassword(password, user.password);
        if (!ok) {
            return res.status(401).json({ error: 'Credenciales inválidas' });
        }

        if (!user.email_verificado) {
            return res.status(403).json({
                error: 'Verifica tu correo con el código que enviamos antes de iniciar sesión.',
                code: 'EMAIL_NOT_VERIFIED',
                correo: user.correo,
            });
        }

        const token = signToken({ sub: user.id, correo: user.correo, rol: user.rol });

        res.json({ token, user: sanitizeUser(await usuarioModel.findById(user.id)) });
    } catch (err) {
        console.error('Error en login:', err.message);
        res.status(500).json({ error: 'No se pudo iniciar sesión', detalle: err.message });
    }
};

const me = async (req, res) => {
    try {
        const user = await usuarioModel.findById(req.user.sub);
        if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
        res.json({ user: sanitizeUser(user) });
    } catch (err) {
        console.error('Error en me:', err.message);
        res.status(500).json({ error: 'No se pudo obtener el usuario' });
    }
};

module.exports = {
    register,
    login,
    verifyEmail,
    resendVerification,
    me,
};
