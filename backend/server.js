// Importar los módulos necesarios
const express = require('express');
const cors = require('cors');
require('dotenv').config(); // Para cargar variables de entorno desde un archivo .env

// Importar las rutas
const authRoutes = require('./src/routes/authRoutes');
const catalogoRoutes = require('./src/routes/catalogoRoutes');
const evaluacionRoutes = require('./src/routes/evaluacionRoutes');

// Crear una instancia de la aplicación Express
const app = express();

// Middlewares
app.use(cors()); // Habilita CORS para permitir peticiones desde el frontend
app.use(express.json()); // Permite al servidor entender y procesar JSON en las peticiones

// Rutas de la API
// Asocia las rutas importadas con un prefijo de URL
app.use('/api/auth', authRoutes);
app.use('/api/catalogos', catalogoRoutes);
app.use('/api/evaluaciones', evaluacionRoutes);

// Definir el puerto en el que correrá el servidor
const PORT = process.env.PORT || 3000;

// Iniciar el servidor
app.listen(PORT, () => {
  console.log(`Servidor corriendo en el puerto ${PORT}`);
});