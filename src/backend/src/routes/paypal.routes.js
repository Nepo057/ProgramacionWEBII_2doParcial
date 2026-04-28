const express = require('express');
const paypalController = require('../controllers/paypal.controller');

const router = express.Router();

router.get('/paypal/config', paypalController.getConfig);
router.post('/paypal/crear-orden', paypalController.createOrder);
router.post('/paypal/capturar-orden', paypalController.captureOrder);

module.exports = router;
