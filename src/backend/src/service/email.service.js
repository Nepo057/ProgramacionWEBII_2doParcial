const nodemailer = require('nodemailer');

/**
 * Gmail / SMTP común:
 * - 465 → TLS implícito → secure: true
 * - 587 → STARTTLS (saludo en claro y luego TLS) → secure: false (combinar 587 + secure:true rompe la conexión)
 * La contraseña de aplicación de Google a veces se copia con espacios; deben quitarse.
 */
const buildTransporter = () => {
    const port = Number(process.env.SMTP_PORT || 465);
    const pass = String(process.env.SMTP_PASS || '').replace(/\s/g, '');
    const secureExplicit = process.env.SMTP_SECURE;

    let secure;
    if (port === 587) {
        secure = false;
    } else if (port === 465) {
        secure = secureExplicit !== 'false';
    } else {
        secure =
            secureExplicit === 'true' ? true : secureExplicit === 'false' ? false : port === 465;
    }

    if (process.env.SMTP_DEBUG === 'true') {
        console.log('[SMTP] host=%s port=%s secure=%s user=%s passLen=%s', process.env.SMTP_HOST || 'smtp.gmail.com', port, secure, process.env.SMTP_USER || '(vacío)', pass.length);
    }

    return nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port,
        secure,
        requireTLS: port === 587,
        auth: {
            user: process.env.SMTP_USER,
            pass,
        },
        connectionTimeout: 30_000,
        greetingTimeout: 30_000,
        tls: {
            rejectUnauthorized: process.env.SMTP_TLS_STRICT === 'true',
        },
    });
};

async function sendReceiptEmail({ to, customerName, orderId, xmlContent, total }) {
    const dest = to != null ? String(to).trim() : '';
    if (!dest) {
        console.warn('Recibo por correo: sin destinatario, envío omitido.');
        return { skipped: true };
    }

    if (!xmlContent) {
        throw new Error('Falta contenido del recibo XML');
    }

    const transporter = buildTransporter();

    const fromAddress = process.env.SMTP_FROM || process.env.SMTP_USER || dest;
    const safeName = customerName || 'cliente';
    const safeId = orderId || 'sin-folio';
    const totalText = total != null
        ? `<p>Total pagado: <strong>$${Number(total).toFixed(2)} MXN</strong></p>`
        : '';

    const html = `
        <div style="font-family: Arial, sans-serif; color: #1f2937; line-height: 1.6;">
            <h2 style="color: #0ea5e9; margin-bottom: 4px;">¡Gracias por tu compra, ${safeName}!</h2>
            <p>Tu pedido <strong>${safeId}</strong> se procesó correctamente.</p>
            ${totalText}
            <p>Adjuntamos el recibo en formato XML para tus registros.</p>
            <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 16px 0;" />
            <p style="font-size: 12px; color: #6b7280;">AutoPartes · Refacciones para tu auto</p>
        </div>
    `;

    const info = await transporter.sendMail({
        from: `"AutoPartes" <${fromAddress}>`,
        to: dest,
        subject: `Recibo de tu pedido ${safeId}`,
        html,
        attachments: [
            {
                filename: `recibo-${safeId}.xml`,
                content: xmlContent,
                contentType: 'application/xml',
            },
        ],
    });

    console.log('Correo de recibo enviado. messageId:', info.messageId, ' to:', dest);

    return { messageId: info.messageId };
}

async function sendVerificationCodeEmail({ to, nombre, code }) {
    const dest = to != null ? String(to).trim() : '';
    if (!dest) {
        throw new Error('Falta destinatario');
    }

    const transporter = buildTransporter();
    const fromAddress = process.env.SMTP_FROM || process.env.SMTP_USER || dest;
    const safeName = nombre || 'Usuario';

    const html = `
        <div style="font-family: Arial, sans-serif; color: #1f2937; line-height: 1.6;">
            <h2 style="color: #7c3aed;">AutoPartes · Verifica tu correo</h2>
            <p>Hola <strong>${safeName}</strong>,</p>
            <p>Tu código de verificación es:</p>
            <p style="font-size: 28px; letter-spacing: 8px; font-weight: 800; color: #4f46e5;">${code}</p>
            <p>Vence en <strong>15 minutos</strong>. Si no creaste esta cuenta, ignora este mensaje.</p>
            <p style="font-size: 12px; color: #6b7280;">AutoPartes · Refacciones para tu auto</p>
        </div>
    `;

    const info = await transporter.sendMail({
        from: `"AutoPartes" <${fromAddress}>`,
        to: dest,
        subject: 'Tu código de verificación — AutoPartes',
        html,
    });

    console.log('Código de verificación enviado. messageId:', info.messageId, ' to:', dest);
    return { messageId: info.messageId };
}

module.exports = {
    sendReceiptEmail,
    sendVerificationCodeEmail,
};
