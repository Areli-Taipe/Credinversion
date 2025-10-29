const jwt = require('jsonwebtoken');
require('dotenv').config();

// Middleware para proteger rutas verificando el token JWT
module.exports = function(req, res, next) {
    // Obtener el token de la cabecera 'x-auth-token'
    const token = req.header('x-auth-token');

    // Si no hay token, denegar el acceso
    if (!token) {
        return res.status(401).json({ msg: 'No hay token, autorización denegada.' });
    }

    try {
        // Verificar el token
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'tu_secreto_jwt');
        
        // Añadir el payload del usuario decodificado al objeto de la petición (req)
        req.user = decoded.user;
        next(); // Pasar al siguiente middleware o controlador
    } catch (err) {
        res.status(401).json({ msg: 'El token no es válido.' });
    }
};