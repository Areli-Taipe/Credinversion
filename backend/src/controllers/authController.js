const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

// Función para registrar un nuevo usuario
exports.register = async (req, res) => {
    const { nombre_completo, email, password } = req.body;

    // Validación básica
    if (!nombre_completo || !email || !password) {
        return res.status(400).json({ msg: 'Por favor, ingrese todos los campos.' });
    }

    try {
        // Verificar si el usuario ya existe
        const [existingUser] = await pool.query('SELECT email FROM usuarios WHERE email = ?', [email]);
        if (existingUser.length > 0) {
            return res.status(400).json({ msg: 'El correo electrónico ya está registrado.' });
        }

        // Hashear la contraseña
        const salt = await bcrypt.genSalt(10);
        const password_hash = await bcrypt.hash(password, salt);

        // Insertar nuevo usuario en la base de datos
        const [newUser] = await pool.query(
            'INSERT INTO usuarios (nombre_completo, email, password_hash) VALUES (?, ?, ?)',
            [nombre_completo, email, password_hash]
        );

        // Enviar respuesta exitosa
        res.status(201).json({ msg: 'Usuario registrado exitosamente.' });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Error del servidor');
    }
};

// Función para iniciar sesión
exports.login = async (req, res) => {
    const { email, password } = req.body;

    // Validación básica
    if (!email || !password) {
        return res.status(400).json({ msg: 'Por favor, ingrese todos los campos.' });
    }

    try {
        // Buscar usuario por email
        const [users] = await pool.query('SELECT * FROM usuarios WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(400).json({ msg: 'Credenciales inválidas.' });
        }

        const user = users[0];

        // Comparar contraseñas
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(400).json({ msg: 'Credenciales inválidas.' });
        }

        // Crear el payload para el JWT (JSON Web Token)
        const payload = {
            user: {
                id: user.id_usuario,
                nombre: user.nombre_completo
            }
        };

        // Firmar el token
        jwt.sign(
            payload,
            process.env.JWT_SECRET || 'tu_secreto_jwt', // Usa una variable de entorno para el secreto
            { expiresIn: '5h' }, // El token expira en 5 horas
            (err, token) => {
                if (err) throw err;
                res.json({ token, userName: user.nombre_completo });
            }
        );

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Error del servidor');
    }
};
