const express = require('express');
const router = express.Router();
const evaluacionController = require('../controllers/evaluacionController');
const authMiddleware = require('../middleware/authMiddleware');

// Aplicar el middleware de autenticación a todas las rutas de este archivo
router.use(authMiddleware);

// Ruta para guardar una nueva evaluación
router.post('/', evaluacionController.guardarEvaluacion);

// Ruta para obtener el historial de evaluaciones del usuario logueado
router.get('/', evaluacionController.getHistorialEvaluaciones);

// Ruta para obtener todos los detalles de una evaluación específica por su ID
router.get('/:id', evaluacionController.getEvaluacionById);

// Ruta para eliminar una evaluación específica por su ID
router.delete('/:id', evaluacionController.deleteEvaluacion);

module.exports = router;
