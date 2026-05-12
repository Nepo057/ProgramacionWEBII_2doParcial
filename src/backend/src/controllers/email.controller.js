const emailService = require('../service/email.service');

const sendReceipt = async (req, res) => {
    try {
        const { to, customerName, orderId, xmlContent, total } = req.body || {};

        if (!xmlContent) {
            return res.status(400).json({ error: 'Falta xmlContent' });
        }

        const result = await emailService.sendReceiptEmail({
            to,
            customerName,
            orderId,
            xmlContent,
            total,
        });

        if (result.skipped) {
            return res.json({ ok: true, skipped: true });
        }

        res.json({ ok: true, messageId: result.messageId });
    } catch (err) {
        console.error('Error en sendReceipt:', err.message, err.stack || '');
        res.status(500).json({
            error: 'No se pudo enviar el recibo por correo',
            detalle: err.message,
        });
    }
};

module.exports = {
    sendReceipt,
};

const resendVerification = async (req, res) => {
    try {
        const { email } = req.body || {};

        if (!email) {
            return res.status(400).json({ error: 'Falta el campo email' });
        }

        // Busca el usuario en BD y obtén su código/nombre
        // (ajusta según tu modelo de usuario)
        const [rows] = await db.query(
            'SELECT nombre, verification_code FROM usuarios WHERE email = ? AND email_verificado = 0',
            [email]
        );

        if (!rows.length) {
            return res.status(404).json({ error: 'Usuario no encontrado o ya verificado' });
        }

        const { nombre, verification_code } = rows[0];

        await emailService.sendVerificationCodeEmail({
            to: email,
            nombre,
            code: verification_code,
        });

        res.json({ ok: true, message: 'Correo de verificación reenviado' });
    } catch (err) {
        console.error('Error en resendVerification:', err.message);
        res.status(500).json({ error: 'No se pudo reenviar el correo', detalle: err.message });
    }
};

module.exports = { sendReceipt, resendVerification };