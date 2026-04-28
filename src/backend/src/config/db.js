const mysql = require('mysql2');
require('dotenv').config();

const conexion = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
});

conexion.getConnection((err, connection) => {
    if (err) {
        console.error('Error al conectar a la base de datos:', err);
        return;
    }

    console.log('Conexión exitosa a la base de datos');
    connection.release();
});

module.exports = conexion;