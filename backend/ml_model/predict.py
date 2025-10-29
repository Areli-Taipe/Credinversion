import sys
import json
import pandas as pd
import joblib
import os

def predict():
    # 1. Obtiene la ruta del directorio donde se encuentra este script
    script_dir = os.path.dirname(os.path.abspath(__file__))
    # 2. Combina esa ruta con el nombre del archivo del modelo
    model_path = os.path.join(script_dir, 'modelo_credito.joblib')

    try:
        # Cargar el modelo desde la ruta correcta
        model = joblib.load(model_path)
    except FileNotFoundError:
        print(json.dumps({"error": "Modelo no encontrado. Por favor, entrene el modelo primero."}))
        return

    # Si no se pasan datos, muestra un mensaje de ayuda en lugar de fallar.
    if len(sys.argv) < 2:
        print(json.dumps({
            "error": "No se proporcionaron datos para la predicción.",
            "uso_correcto": "Este script espera los datos del cliente en formato JSON como argumento."
        }))
        return

    # Leer los datos de entrada pasados como argumento
    input_data = sys.argv[1]
    data = json.loads(input_data)
    
    # Convertir los datos a un DataFrame de Pandas
    df = pd.DataFrame([data])
    
    # Orden esperado de las columnas según el modelo entrenado
    feature_order = [
        'monto_solicitado', 'id_sexo', 'id_grado_instruccion', 'id_actividad', 
        'venta_media', 'otros_ingresos_diarios', 'sueldo_mensual_neto',
        'gasto_canasta', 'gasto_vivienda', 'gasto_alquiler', 'excedente_diario'
    ]

    # Agregar columnas faltantes con valor 0
    for col in feature_order:
        if col not in df.columns:
            df[col] = 0  # o puedes poner None, según tu modelo

    # Reordenar las columnas según el modelo
    df = df[feature_order]

    # Realizar la predicción
    prediction = model.predict(df)[0]
    
    # Obtener la probabilidad de la predicción (confianza)
    probabilities = model.predict_proba(df)[0]
    confidence = probabilities[prediction]
    
    # Preparar el resultado
    label = "APROBADO" if prediction == 1 else "RECHAZADO"
    result = {
        "prediction": int(prediction),
        "confidence": float(confidence),
        "label": label
    }
    
    # Imprimir el resultado como un JSON
    print(json.dumps(result)) 

if __name__ == '__main__':
    predict()
