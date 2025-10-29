const pool = require('../config/db');

// Obtener todos los datos necesarios para los selectores del formulario
exports.getAllCatalogos = async (req, res) => {
    try {
        const [actividades] = await pool.query('SELECT id_actividad as id, nombre FROM cat_actividades ORDER BY nombre');
        const [tiposIngreso] = await pool.query('SELECT id_tipo_ingreso as id, nombre FROM cat_tipos_ingreso ORDER BY nombre');
        const [frecuencias] = await pool.query('SELECT id_frecuencia as id, nombre FROM cat_frecuencias');
        const [periodos] = await pool.query('SELECT id_periodo as id, codigo, descripcion, interes_decimal, numero_cuotas FROM cat_periodos');
        const [entidadesFinancieras] = await pool.query("SELECT id_entidad as id, nombre FROM cat_entidades WHERE tipo = 'FINANCIERA' ORDER BY nombre");
        const [entidadesBancarias] = await pool.query("SELECT id_entidad as id, nombre FROM cat_entidades WHERE tipo = 'BANCARIA' ORDER BY nombre");
        const [gradosInstruccion] = await pool.query("SELECT id_grado_instruccion as id, nombre FROM cat_grados_instruccion");
        const [sexos] = await pool.query("SELECT id_sexo as id, nombre FROM cat_sexos");

        // Devolver todos los datos en un solo objeto JSON
        res.json({
            actividades,
            tiposIngreso,
            frecuencias,
            periodos,
            entidadesFinancieras,
            entidadesBancarias,
            gradosInstruccion,
            sexos
        });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Error del servidor al obtener los catálogos');
    }
};
