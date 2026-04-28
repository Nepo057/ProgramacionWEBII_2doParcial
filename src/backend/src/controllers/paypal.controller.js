const { paypalConfig, isPaypalConfigured } = require('../config/paypal.config');
const { createPaypalOrder, capturePaypalOrder } = require('../service/paypal.service');

const getConfig = (req, res) => {
    if (!isPaypalConfigured()) {
        return res.status(500).json({
            error: 'PayPal no está configurado en el backend',
        });
    }

    res.json({
        clientId: paypalConfig.clientId,
        currency: paypalConfig.currency,
    });
};

const createOrder = async (req, res) => {
    try {
        const { items, total } = req.body;

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                error: 'El carrito está vacío',
            });
        }

        if (!total || Number(total) <= 0) {
            return res.status(400).json({
                error: 'El total es inválido',
            });
        }

        const order = await createPaypalOrder({ items, total });

        res.status(200).json({
            id: order.id,
            status: order.status,
        });
    } catch (error) {
        console.error('Error en createOrder:', error.message);

        res.status(500).json({
            error: 'No se pudo crear la orden',
            detalle: error.message,
        });
    }
};

const captureOrder = async (req, res) => {
    try {
        const { orderId } = req.body;

        if (!orderId) {
            return res.status(400).json({
                error: 'orderId es obligatorio',
            });
        }

        const captureData = await capturePaypalOrder(orderId);

        res.status(200).json(captureData);
    } catch (error) {
        console.error('Error en captureOrder:', error.message);

        res.status(500).json({
            error: 'No se pudo capturar la orden',
            detalle: error.message,
        });
    }
};

module.exports = {
    getConfig,
    createOrder,
    captureOrder,
};
