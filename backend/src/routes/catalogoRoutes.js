const express = require('express');
const router = express.Router();
const catalogoController = require('../controllers/catalogoController');

// Ruta para obtener todas las opciones de los selectores (catálogos)
router.get('/all', catalogoController.getAllCatalogos);

module.exports = router;

