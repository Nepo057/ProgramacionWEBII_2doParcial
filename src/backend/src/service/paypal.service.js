<<<<<<< HEAD
const { Agent } = require('undici');
const { paypalConfig, isPaypalConfigured } = require('../config/paypal.config');

// En Windows es común que antivirus/proxys corporativos inyecten certificados SSL
// que Node.js no reconoce (error UNABLE_TO_VERIFY_LEAF_SIGNATURE).
// Para entornos de desarrollo con el sandbox de PayPal, permitimos relajar la
// verificación TLS sólo para las llamadas a PayPal.
const paypalDispatcher = new Agent({
    connect: {
        rejectUnauthorized: process.env.PAYPAL_TLS_INSECURE === 'false',
    },
});

async function paypalFetch(url, options = {}) {
    try {
        return await fetch(url, { ...options, dispatcher: paypalDispatcher });
    } catch (error) {
        const cause = error.cause ? ` (causa: ${error.cause.code || error.cause.message})` : '';
        throw new Error(`Fallo de red al contactar PayPal${cause}`);
    }
}

=======
const { paypalConfig, isPaypalConfigured } = require('../config/paypal.config');

>>>>>>> 8a47283b75d7b7a459a980f7130aed3f425b7e06
function getBasicAuth() {
    return Buffer
        .from(`${paypalConfig.clientId}:${paypalConfig.clientSecret}`)
        .toString('base64');
}

async function getAccessToken() {
    if (!isPaypalConfigured()) {
        throw new Error('Faltan PAYPAL_CLIENT_ID o PAYPAL_CLIENT_SECRET en el archivo .env');
    }

<<<<<<< HEAD
    const response = await paypalFetch(`${paypalConfig.baseUrl}/v1/oauth2/token`, {
=======
    const response = await fetch(`${paypalConfig.baseUrl}/v1/oauth2/token`, {
>>>>>>> 8a47283b75d7b7a459a980f7130aed3f425b7e06
        method: 'POST',
        headers: {
            Authorization: `Basic ${getBasicAuth()}`,
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: 'grant_type=client_credentials',
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(`Error obteniendo access token: ${JSON.stringify(data)}`);
    }

    return data.access_token;
}

function normalizeItems(items) {
    return items.map((item) => {
        const quantity = Number(item.quantity || item.cantidad || 1);
        const price = Number(item.price || item.precio || 0);

        return {
            name: item.name || item.nombre || 'Producto',
            quantity: quantity > 0 ? quantity : 1,
            price,
        };
    });
}

async function createPaypalOrder(orderData) {
    const accessToken = await getAccessToken();
    const items = normalizeItems(orderData.items);
    const total = Number(orderData.total || items.reduce((acc, item) => acc + item.price * item.quantity, 0));

    const body = {
        intent: 'CAPTURE',
        purchase_units: [
            {
                amount: {
                    currency_code: paypalConfig.currency,
                    value: total.toFixed(2),
                    breakdown: {
                        item_total: {
                            currency_code: paypalConfig.currency,
                            value: total.toFixed(2),
                        },
                    },
                },
                items: items.map((item) => ({
                    name: item.name,
                    quantity: String(item.quantity),
                    unit_amount: {
                        currency_code: paypalConfig.currency,
                        value: item.price.toFixed(2),
                    },
                })),
            },
        ],
    };

<<<<<<< HEAD
    const response = await paypalFetch(`${paypalConfig.baseUrl}/v2/checkout/orders`, {
=======
    const response = await fetch(`${paypalConfig.baseUrl}/v2/checkout/orders`, {
>>>>>>> 8a47283b75d7b7a459a980f7130aed3f425b7e06
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(body),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(`Error creando orden PayPal: ${JSON.stringify(data)}`);
    }

    return data;
}

async function capturePaypalOrder(orderId) {
    const accessToken = await getAccessToken();

<<<<<<< HEAD
    const response = await paypalFetch(
=======
    const response = await fetch(
>>>>>>> 8a47283b75d7b7a459a980f7130aed3f425b7e06
        `${paypalConfig.baseUrl}/v2/checkout/orders/${orderId}/capture`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${accessToken}`,
            },
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(`Error capturando orden PayPal: ${JSON.stringify(data)}`);
    }

    return data;
}

module.exports = {
    getAccessToken,
    createPaypalOrder,
    capturePaypalOrder,
};

