const { paypalConfig, isPaypalConfigured } = require('../config/paypal.config');
const { createPaypalOrder, capturePaypalOrder } = require('../service/paypal.service');
<<<<<<< HEAD
const productoModel = require('../models/producto.model');
=======
>>>>>>> 8a47283b75d7b7a459a980f7130aed3f425b7e06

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

<<<<<<< HEAD
        const lines = productoModel.aggregateOrderLines(items);
        if (lines.length === 0) {
            return res.status(400).json({
                error: 'No se pudo leer los productos del pedido',
            });
        }

        const stockCheck = await productoModel.validateStockAgainstDb(lines);
        if (!stockCheck.ok) {
            return res.status(409).json({
                error: stockCheck.message,
            });
        }

=======
>>>>>>> 8a47283b75d7b7a459a980f7130aed3f425b7e06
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
<<<<<<< HEAD
        const { orderId, items } = req.body;
=======
        const { orderId } = req.body;
>>>>>>> 8a47283b75d7b7a459a980f7130aed3f425b7e06

        if (!orderId) {
            return res.status(400).json({
                error: 'orderId es obligatorio',
            });
        }

<<<<<<< HEAD
        const lines = productoModel.aggregateOrderLines(items ?? []);
        if (lines.length === 0) {
            return res.status(400).json({
                error: 'Debes enviar los productos del pedido para validar y descontar inventario',
            });
        }

        const stockCheck = await productoModel.validateStockAgainstDb(lines);
        if (!stockCheck.ok) {
            return res.status(409).json({
                error: stockCheck.message,
            });
        }

        const reserved = await productoModel.reserveStockForPurchase(lines);
        if (!reserved.ok) {
            return res.status(409).json({
                error: 'No hay stock suficiente (pudo reservarse en otro pedido). Actualiza el carrito e intenta de nuevo.',
                productId: reserved.productId,
            });
        }

        try {
            const captureData = await capturePaypalOrder(orderId);
            return res.status(200).json(captureData);
        } catch (captureErr) {
            await productoModel.restoreStockAfterFailedCapture(lines);
            throw captureErr;
        }
=======
        const captureData = await capturePaypalOrder(orderId);

        res.status(200).json(captureData);
>>>>>>> 8a47283b75d7b7a459a980f7130aed3f425b7e06
    } catch (error) {
        console.error('Error en captureOrder:', error.message);

        res.status(500).json({
<<<<<<< HEAD
            error: 'No se pudo capturar el pago',
=======
            error: 'No se pudo capturar la orden',
>>>>>>> 8a47283b75d7b7a459a980f7130aed3f425b7e06
            detalle: error.message,
        });
    }
};

module.exports = {
    getConfig,
    createOrder,
    captureOrder,
};
