const express = require('express');
const router = express.Router();
const emailController = require('../controllers/email.controller');
const { requireAuth } = require('../middlewares/auth.middleware');

router.post('/email/recibo', requireAuth, emailController.sendReceipt);

module.exports = router;

