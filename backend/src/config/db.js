const mysql = require('mysql2/promise');
require('dotenv').config();

// Crear un "pool" de conexiones a la base de datos.
// El pool gestiona múltiples conexiones para mejorar el rendimiento.
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  // password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'creditos_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Mensaje de éxito si la conexión es correcta
pool.getConnection()
  .then(connection => {
    console.log('Conexión a la base de datos MySQL establecida correctamente.');
    connection.release(); // Liberar la conexión
  })
  .catch(err => {
    console.error('Error al conectar con la base de datos:', err.message);
  });

module.exports = pool;
