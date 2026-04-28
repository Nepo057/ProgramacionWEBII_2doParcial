const db = require('../config/db');

const fallbackProducts = [
    {
        id: 1,
        name: 'Filtro de aceite',
        description: 'Filtro compatible para mantenimiento preventivo.',
        price: 180,
        imageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Engine_oil_filter.JPG',
        category: 'Motor',
        inStock: true,
    },
    {
        id: 2,
        name: 'Balatas delanteras',
        description: 'Juego de balatas para eje delantero.',
        price: 720,
        imageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Brake_pad.jpg',
        category: 'Frenos',
        inStock: true,
    },
    {
        id: 3,
        name: 'Bujía iridium',
        description: 'Bujía de alto rendimiento para motor a gasolina.',
        price: 145,
        imageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Sparkplug.jpg',
        category: 'Encendido',
        inStock: false,
    },
];

const defaultImageUrl = 'https://commons.wikimedia.org/wiki/Special:FilePath/Engine_oil_filter.JPG';

const mapRowToProduct = (row) => ({
    id: row.id,
    name: row.nombre,
    description: row.descripcion ?? '',
    price: Number(row.precio),
    imageUrl: row.imagen || defaultImageUrl,
    category: [row.marca, row.modelo, row.tipo_pieza].filter(Boolean).join(' · '),
    inStock: Number(row.stock) > 0,
});

const getAll = (callback) => {
    const sql = 'SELECT * FROM productos';

    db.query(sql, (err, results) => {
        if (err) {
            console.error('Error al obtener productos desde MySQL. Usando productos locales:', err.message);
            callback(null, fallbackProducts);
            return;
        }

        callback(null, results.map(mapRowToProduct));
    });
};

module.exports = {
    getAll,
};
