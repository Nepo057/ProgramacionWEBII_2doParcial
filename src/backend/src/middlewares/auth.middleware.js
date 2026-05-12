const jwt = require('jsonwebtoken');

const getJwtSecret = () =>
    process.env.JWT_SECRET || 'cambia-este-secreto-en-produccion';

const getJwtExpiresIn = () => process.env.JWT_EXPIRES_IN || '7d';

const signToken = (payload) =>
    jwt.sign(payload, getJwtSecret(), { expiresIn: getJwtExpiresIn() });

const requireAuth = (req, res, next) => {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;

    if (!token) {
        return res.status(401).json({ error: 'Token requerido' });
    }

    try {
        req.user = jwt.verify(token, getJwtSecret());
        next();
    } catch (err) {
        return res.status(401).json({ error: 'Token inválido o expirado' });
    }
};

module.exports = {
    signToken,
    requireAuth,
};
