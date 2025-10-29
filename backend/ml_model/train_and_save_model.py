import pandas as pd
from sqlalchemy import create_engine  # Se usa SQLAlchemy para una conexión más robusta
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.impute import SimpleImputer
import joblib
import os

def fetch_data_from_db():
    """
    Se conecta a la base de datos usando SQLAlchemy para extraer los datos.
    """
    try:
        # Cadena de conexión para SQLAlchemy (formato: 'dialect+driver://user:password@host/database')
        #db_connection_str = 'mysql+mysqlconnector://root:root@localhost/creditos_db'
        db_connection_str = 'mysql+mysqlconnector://root@localhost/creditos_db'
        db_connection = create_engine(db_connection_str)

        query = """
            SELECT 
                monto_solicitado, id_sexo, id_grado_instruccion, id_actividad, 
                venta_media, otros_ingresos_diarios, sueldo_mensual_neto,
                gasto_canasta, gasto_vivienda, gasto_alquiler, excedente_diario,
                condicion_resultado 
            FROM evaluaciones
            WHERE condicion_resultado IS NOT NULL AND condicion_resultado != '';
        """
        df = pd.read_sql(query, db_connection)
        
        # Convertir el resultado a 1 (APROBADO) y 0 (RECHAZADO)
        df['target'] = df['condicion_resultado'].apply(lambda x: 1 if 'APROBADO' in str(x).upper() else 0)
        df = df.drop('condicion_resultado', axis=1)
        
        print(f"Datos extraídos: {df.shape[0]} filas.")
        return df
    except Exception as e:
        print(f"Error al conectar con la base de datos: {e}")
        return pd.DataFrame()

def train_model():
    df = fetch_data_from_db()
    if df.empty or len(df) < 10: # Se añade una comprobación para un mínimo de datos
        print("No hay suficientes datos para entrenar el modelo. Se necesitan al menos 10 filas.")
        return

    # --- DIAGNÓSTICO AÑADIDO ---
    # Imprime la distribución de las clases para ver si los datos están desbalanceados.
    print("\nDistribución de clases (0=RECHAZADO, 1=APROBADO):")
    print(df['target'].value_counts())
    print("-" * 30)
    # ---------------------------

    # Separar características (X) y el objetivo (y)
    X = df.drop('target', axis=1)
    y = df['target']

    # Dividir los datos en conjuntos de entrenamiento y prueba
    # Se usa 'stratify=y' para mantener la proporción de clases en ambos conjuntos, muy importante con pocos datos.
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

    # Identificar columnas numéricas y categóricas
    numeric_features = X.select_dtypes(include=['int64', 'float64']).columns
    # Se asume que las columnas con IDs son categóricas, si no son objetos, hay que convertirlas.
    categorical_features = X.select_dtypes(include=['object', 'category']).columns

    # Crear pipelines de preprocesamiento
    numeric_transformer = Pipeline(steps=[
        ('imputer', SimpleImputer(strategy='median')),
        ('scaler', StandardScaler())])

    categorical_transformer = Pipeline(steps=[
        ('imputer', SimpleImputer(strategy='most_frequent')),
        ('onehot', OneHotEncoder(handle_unknown='ignore'))])

    # Combinar los preprocesadores
    preprocessor = ColumnTransformer(
        transformers=[
            ('num', numeric_transformer, numeric_features),
            ('cat', categorical_transformer, categorical_features)])

    # Crear el pipeline final con el preprocesador y el modelo
    model_pipeline = Pipeline(steps=[('preprocessor', preprocessor),
                                     ('classifier', RandomForestClassifier(n_estimators=100, random_state=42))])

    # Entrenar el modelo
    model_pipeline.fit(X_train, y_train)

    # Evaluar el modelo
    accuracy = model_pipeline.score(X_test, y_test)
    print(f"\nPrecisión del modelo en el conjunto de prueba: {accuracy:.2f}")

    # Obtiene la ruta del directorio donde se encuentra este script
    script_dir = os.path.dirname(os.path.abspath(__file__))
    # Combina esa ruta con el nombre del archivo del modelo
    model_path = os.path.join(script_dir, 'modelo_credito.joblib')

    # Guardar el pipeline del modelo en la ruta correcta
    joblib.dump(model_pipeline, model_path)
    print(f"Modelo entrenado y guardado en: {model_path}")

if __name__ == '__main__':
    train_model()
