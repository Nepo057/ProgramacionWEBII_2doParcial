const db = require('../config/db');

<<<<<<< HEAD
const pool = db.promise();

=======
>>>>>>> 8a47283b75d7b7a459a980f7130aed3f425b7e06
const fallbackProducts = [
    {
        id: 1,
        name: 'Filtro de aceite',
        description: 'Filtro compatible para mantenimiento preventivo.',
        price: 180,
        imageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Engine_oil_filter.JPG',
        category: 'Motor',
        inStock: true,
<<<<<<< HEAD
        stock: 12,
=======
>>>>>>> 8a47283b75d7b7a459a980f7130aed3f425b7e06
    },
    {
        id: 2,
        name: 'Balatas delanteras',
        description: 'Juego de balatas para eje delantero.',
        price: 720,
        imageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Brake_pad.jpg',
        category: 'Frenos',
        inStock: true,
<<<<<<< HEAD
        stock: 8,
=======
>>>>>>> 8a47283b75d7b7a459a980f7130aed3f425b7e06
    },
    {
        id: 3,
        name: 'Bujía iridium',
        description: 'Bujía de alto rendimiento para motor a gasolina.',
        price: 145,
        imageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Sparkplug.jpg',
        category: 'Encendido',
        inStock: false,
<<<<<<< HEAD
        stock: 0,
=======
>>>>>>> 8a47283b75d7b7a459a980f7130aed3f425b7e06
    },
];

const defaultImageUrl = 'https://commons.wikimedia.org/wiki/Special:FilePath/Engine_oil_filter.JPG';

<<<<<<< HEAD
const mapRowToProduct = (row) => {
    const stock = Math.max(0, Math.floor(Number(row.stock) || 0));
    return {
        id: row.id,
        name: row.nombre,
        description: row.descripcion ?? '',
        price: Number(row.precio),
        imageUrl: row.imagen || defaultImageUrl,
        category: [row.marca, row.modelo, row.tipo_pieza].filter(Boolean).join(' · '),
        inStock: stock > 0,
        stock,
    };
};
=======
const mapRowToProduct = (row) => ({
    id: row.id,
    name: row.nombre,
    description: row.descripcion ?? '',
    price: Number(row.precio),
    imageUrl: row.imagen || defaultImageUrl,
    category: [row.marca, row.modelo, row.tipo_pieza].filter(Boolean).join(' · '),
    inStock: Number(row.stock) > 0,
});
>>>>>>> 8a47283b75d7b7a459a980f7130aed3f425b7e06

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

<<<<<<< HEAD
/**
 * Agrupa líneas por id de producto (misma fila del carrito puede repetirse en teoría).
 * @param {any[]} items
 * @returns {{ id: number, quantity: number }[]}
 */
function aggregateOrderLines(items) {
    if (!Array.isArray(items)) {
        return [];
    }

    const map = new Map();
    for (const item of items) {
        const id = Number(item.id);
        if (!Number.isFinite(id)) {
            continue;
        }
        const q = Math.max(1, Math.floor(Number(item.quantity ?? item.cantidad ?? 1)));
        map.set(id, (map.get(id) || 0) + q);
    }

    return [...map.entries()].map(([id, quantity]) => ({ id, quantity }));
}

/**
 * Comprueba stock en MySQL sin modificar (para crear orden PayPal).
 */
async function validateStockAgainstDb(lines) {
    if (!lines.length) {
        return { ok: false, message: 'No hay productos en el pedido' };
    }

    try {
        const ids = lines.map((l) => l.id);
        const [rows] = await pool.query(
            'SELECT id, nombre, stock FROM productos WHERE id IN (?)',
            [ids]
        );

        const byId = new Map(rows.map((r) => [r.id, { stock: Math.max(0, Math.floor(Number(r.stock) || 0)), nombre: r.nombre }]));

        for (const { id, quantity } of lines) {
            const row = byId.get(id);
            if (!row) {
                return { ok: false, message: `El producto (id ${id}) no existe en el almacén` };
            }
            if (quantity > row.stock) {
                return {
                    ok: false,
                    message: `Stock insuficiente para «${row.nombre || id}»: hay ${row.stock}, se piden ${quantity}.`,
                };
            }
        }

        return { ok: true };
    } catch (err) {
        console.error('validateStockAgainstDb:', err);
        return { ok: false, message: 'No se pudo comprobar el inventario. Intenta de nuevo.' };
    }
}

/**
 * Descuenta stock en una transacción. Cada UPDATE solo pasa si stock >= cantidad.
 * @returns {{ ok: boolean, productId?: number }}
 */
async function reserveStockForPurchase(lines) {
    if (!lines.length) {
        return { ok: false };
    }

    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        for (const { id, quantity } of lines) {
            const [result] = await connection.execute(
                'UPDATE productos SET stock = stock - ? WHERE id = ? AND stock >= ?',
                [quantity, id, quantity]
            );

            if (result.affectedRows === 0) {
                await connection.rollback();
                return { ok: false, productId: id };
            }
        }

        await connection.commit();
        return { ok: true };
    } catch (err) {
        await connection.rollback();
        console.error('reserveStockForPurchase:', err);
        throw err;
    } finally {
        connection.release();
    }
}

/**
 * Devuelve stock al fallar el cobro después de una reserva.
 */
async function restoreStockAfterFailedCapture(lines) {
    if (!lines.length) {
        return;
    }

    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        for (const { id, quantity } of lines) {
            await connection.execute('UPDATE productos SET stock = stock + ? WHERE id = ?', [quantity, id]);
        }

        await connection.commit();
    } catch (err) {
        await connection.rollback();
        console.error('restoreStockAfterFailedCapture:', err);
        throw err;
    } finally {
        connection.release();
    }
}

module.exports = {
    getAll,
    aggregateOrderLines,
    validateStockAgainstDb,
    reserveStockForPurchase,
    restoreStockAfterFailedCapture,
=======
module.exports = {
    getAll,
>>>>>>> 8a47283b75d7b7a459a980f7130aed3f425b7e06
};
