const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const paypalConfig = {
    clientId: process.env.PAYPAL_CLIENT_ID,
    clientSecret: process.env.PAYPAL_CLIENT_SECRET,
    baseUrl: process.env.PAYPAL_BASE_URL || process.env.paypal_base_url || 'https://api-m.sandbox.paypal.com',
    currency: process.env.PAYPAL_CURRENCY || 'MXN',
};

const isPaypalConfigured = () => Boolean(paypalConfig.clientId && paypalConfig.clientSecret);

module.exports = {
    paypalConfig,
    isPaypalConfigured,
};
