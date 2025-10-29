const pool = require('../config/db');
const { spawn } = require('child_process');
const path = require('path');

// Función para obtener la predicción de la IA
function getAIPrediction(data) {
    return new Promise((resolve, reject) => {
        // Datos que necesita el modelo
        const modelFeatures = {
            monto_solicitado: data.solicitante.monto,
            id_sexo: data.ids.sexo,
            id_grado_instruccion: data.ids.grado_instruccion,
            id_actividad: data.ids.actividad,
            venta_media: 0,
            otros_ingresos_diarios: data.resultados.excedente,
            sueldo_mensual_neto: 0,
            gasto_canasta: data.valores.gCanasta,
            gasto_alquiler: data.valores.gAlquiler,
            excedente_diario: data.resultados.excedente,
        };

        const dataString = JSON.stringify(modelFeatures);
        const scriptPath = path.join(__dirname, '..', '..', 'ml_model', 'predict.py');
        const pythonProcess = spawn('python', [scriptPath, dataString]);

        let result = '';
        let error = '';

        pythonProcess.stdout.on('data', (data) => {
            result += data.toString();
        });

        pythonProcess.stderr.on('data', (data) => {
            error += data.toString();
        });

        pythonProcess.on('close', (code) => {
            if (code !== 0 || error) {
                console.error(`Python script error: ${error}`);
                return reject(new Error(`Error en el script de Python.`));
            }
            try {
                resolve(JSON.parse(result));
            } catch (e) {
                reject(new Error('Error al parsear la respuesta del modelo de IA.'));
            }
        });
    });
}

// Función para guardar una evaluación completa
exports.guardarEvaluacion = async (req, res) => {
    const id_usuario = req.user.id;
    const {
        solicitante,
        ids,
        valores,
        deudas,
        ventas_ingresos,
        resultados
    } = req.body;

    let aiPrediction = null;
    try {
        aiPrediction = await getAIPrediction(req.body);
        console.log('Predicción de la IA:', aiPrediction);
    } catch (aiError) {
        console.error("Error al obtener la predicción de la IA:", aiError.message);
    }

    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const sqlEvaluacion = `
            INSERT INTO evaluaciones (
                id_usuario, nombre_solicitante, dni, direccion, celular, id_sexo, id_grado_instruccion,
                id_actividad, id_frecuencia, id_periodo, monto_solicitado,
                dias_activos, gasto_canasta, gasto_alquiler, gasto_agua,
                gasto_luz, gasto_internet, gasto_salud, gasto_gas, gasto_ahorro, porc_imprevistos,
                cuota_calculada, excedente_diario, condicion_resultado, monto_propuesto,
                prediccion_ia, confianza_ia, etiqueta_ia
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
        `;

        const [resultEvaluacion] = await connection.query(sqlEvaluacion, [
            id_usuario, solicitante.nombre, solicitante.dni, solicitante.direccion, solicitante.celular, ids.sexo, ids.grado_instruccion,
            ids.actividad, ids.frecuencia, ids.periodo, solicitante.monto,
            valores.diasActivos, valores.gCanasta, valores.gAlquiler, valores.gAgua,
            valores.gLuz, valores.gInternet, valores.gSalud, valores.gGas, valores.gAhorro, valores.gImprevistoPct,
            resultados.cuotaCalculada, resultados.excedente, resultados.condicion, resultados.montoPropuesto,
            aiPrediction ? aiPrediction.prediction : null,
            aiPrediction ? aiPrediction.confidence : null,
            aiPrediction ? aiPrediction.label : null
        ]);

        const id_evaluacion = resultEvaluacion.insertId;

        if (deudas && deudas.length > 0) {
            const sqlDeudas = 'INSERT INTO deudas_evaluacion (id_evaluacion, id_entidad, monto_deuda, id_frecuencia, numero_cuotas) VALUES ?';
            const deudasValues = deudas.map(d => [id_evaluacion, d.id_entidad, d.monto, d.id_frecuencia, d.n]);
            await connection.query(sqlDeudas, [deudasValues]);
        }
        
        if (ventas_ingresos && ventas_ingresos.length > 0) {
            const sqlVentas = 'INSERT INTO ventas_ingresos_evaluacion (id_evaluacion, descripcion, id_tipo_ingreso, id_frecuencia, numero_dias, monto_venta) VALUES ?';
            const ventasValues = ventas_ingresos.map(v => [id_evaluacion, v.descripcion, v.id_tipo_ingreso, v.id_frecuencia, v.numero_dias, v.monto_venta]);
            await connection.query(sqlVentas, [ventasValues]);
        }

        await connection.commit();
        res.status(201).json({ 
            msg: 'Evaluación guardada exitosamente', 
            id_evaluacion,
            prediccion_ia: aiPrediction
        });

    } catch (error) {
        await connection.rollback();
        console.error('Error al guardar la evaluación:', error.message);
        res.status(500).send('Error del servidor al guardar la evaluación');
    } finally {
        connection.release();
    }
};

// Función para obtener el historial de evaluaciones de un usuario
exports.getHistorialEvaluaciones = async (req, res) => {
    const id_usuario = req.user.id;
    try {
        const sql = `
            SELECT 
                id_evaluacion, nombre_solicitante, monto_solicitado, fecha_evaluacion, 
                condicion_resultado, prediccion_ia, confianza_ia, etiqueta_ia
            FROM evaluaciones
            WHERE id_usuario = ?
            ORDER BY fecha_evaluacion DESC;
        `;
        const [evaluaciones] = await pool.query(sql, [id_usuario]);
        res.json(evaluaciones);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Error del servidor al obtener el historial');
    }
};

// Obtener todos los datos de una evaluación específica
exports.getEvaluacionById = async (req, res) => {
    const { id } = req.params;
    const id_usuario = req.user.id;
    try {
        const sqlEvaluacion = 'SELECT * FROM evaluaciones WHERE id_evaluacion = ? AND id_usuario = ?';
        const [evaluaciones] = await pool.query(sqlEvaluacion, [id, id_usuario]);

        if (evaluaciones.length === 0) {
            return res.status(404).json({ msg: 'Evaluación no encontrada o no pertenece al usuario.' });
        }
        
        const sqlDeudas = 'SELECT * FROM deudas_evaluacion WHERE id_evaluacion = ?';
        const [deudas] = await pool.query(sqlDeudas, [id]);
        
        const sqlVentas = 'SELECT * FROM ventas_ingresos_evaluacion WHERE id_evaluacion = ?';
        const [ventas_ingresos] = await pool.query(sqlVentas, [id]);

        const fullData = {
            ...evaluaciones[0],
            deudas: deudas,
            ventas_ingresos: ventas_ingresos
        };

        res.json(fullData);

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Error del servidor al obtener la evaluación.');
    }
};

// Función para eliminar una evaluación
exports.deleteEvaluacion = async (req, res) => {
    const { id } = req.params;
    const id_usuario = req.user.id;

    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const [evaluaciones] = await connection.query(
            'SELECT id_evaluacion FROM evaluaciones WHERE id_evaluacion = ? AND id_usuario = ?',
            [id, id_usuario]
        );

        if (evaluaciones.length === 0) {
            await connection.rollback();
            return res.status(404).json({ msg: 'Evaluación no encontrada o no tiene permiso para eliminarla.' });
        }

        await connection.query('DELETE FROM deudas_evaluacion WHERE id_evaluacion = ?', [id]);
        await connection.query('DELETE FROM ventas_ingresos_evaluacion WHERE id_evaluacion = ?', [id]);
        await connection.query('DELETE FROM evaluaciones WHERE id_evaluacion = ?', [id]);

        await connection.commit();
        res.json({ msg: 'Evaluación eliminada correctamente.' });

    } catch (err) {
        await connection.rollback();
        console.error('Error al eliminar la evaluación:', err.message);
        res.status(500).send('Error del servidor al eliminar la evaluación.');
    } finally {
        connection.release();
    }
};
