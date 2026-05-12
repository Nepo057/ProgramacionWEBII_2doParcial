<<<<<<< HEAD
require('dotenv').config();

=======
>>>>>>> 8a47283b75d7b7a459a980f7130aed3f425b7e06
const express = require('express');
const cors = require('cors');
const productosRoutes = require('./routes/productos.routes');
const paypalRoutes = require('./routes/paypal.routes');
<<<<<<< HEAD
const authRoutes = require('./routes/auth.routes');
const emailRoutes = require('./routes/email.routes');
const app = express();

app.use((req, res, next) => {
    console.log(`[REQUEST] ${req.method} ${req.path}`, req.body);
    next();
});

app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use('/api', productosRoutes);
app.use('/api', paypalRoutes);
app.use('/api', authRoutes);
app.use('/api', emailRoutes);
=======
const app = express();

app.use(cors());
app.use(express.json());
app.use('/api', productosRoutes);
app.use('/api', paypalRoutes);
>>>>>>> 8a47283b75d7b7a459a980f7130aed3f425b7e06

module.exports = app;