const express = require('express');
const router = express.Router();
const productosController = require('../controllers/productos.controller');
router.get('/productos', productosController.getProductos);
module.exports = router;