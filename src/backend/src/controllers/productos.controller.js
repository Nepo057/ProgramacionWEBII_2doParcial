const productoModel = require('../models/producto.model');

const getProductos = (req, res) => {
    productoModel.getAll((err, productos) => {
        if (err) {
            console.error('Error al obtener productos:', err);
            return res.status(500).json({ error: 'Error al obtener productos' });
        }

        res.json(productos);
    });
};

module.exports = {
    getProductos
};