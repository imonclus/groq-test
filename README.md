# Groq Test Project

Este proyecto es un entorno de pruebas sencillo en Python para interactuar con la **API de Groq**, un servicio de inferencia de modelos de lenguaje de gran tamaño (LLM) optimizado para una velocidad extrema.

Permite enviar consultas de chat a modelos como Llama 3 de forma asíncrona y recibir respuestas en tiempo récord.

## Estructura del Proyecto

* **`main.py`**: El script interactivo de consola escrito en Python. Inicializa el cliente asíncrono `AsyncGroq` y permite chatear desde la terminal.
* **`app.py`**: El servidor backend en FastAPI para el cliente web.
* **`static/`**: Carpeta que contiene los archivos de la interfaz web premium:
  * **`static/index.html`**: Estructura de la SPA (Single Page Application).
  * **`static/style.css`**: Estilos premium con glassmorphism y modo oscuro.
  * **`static/script.js`**: Lógica de interacción con la API y renderizado.
* **`.env`**: Archivo de configuración local donde se guarda la variable `GROQ_API_KEY`.
* **`requirements.txt`**: Archivo con las dependencias del proyecto (`groq`, `python-dotenv`, `fastapi`, `uvicorn`).

---

## Requisitos Previos

1. **Python 3.8+** instalado en WSL.
2. Una cuenta en [Groq Console](https://console.groq.com/) para obtener una clave de API.

---

## Instalación y Configuración

Sigue estos pasos desde la terminal (por ejemplo, en WSL):

### 1. Clonar / Navegar al directorio del proyecto
```bash
cd /home/imonclus/projects/groq-test
```

### 2. Crear y activar un entorno virtual (Recomendado)
Para mantener limpias las dependencias de tu sistema:
```bash
python3 -m venv venv
source venv/bin/activate
```

### 3. Instalar dependencias
Instala los paquetes de Python necesarios definidos en `requirements.txt`:
```bash
pip install -r requirements.txt
```

### 4. Configurar variables de entorno
Crea (o edita) un archivo `.env` en la raíz del proyecto y añade tu clave de la API de Groq:
```env
GROQ_API_KEY=tu_clave_de_api_aqui
```

---

## Uso

El proyecto ahora ofrece dos interfaces independientes para interactuar con Groq:

### Interfaz 1: Web de Escritorio Premium (Recomendado)
* **Acceso Rápido (Windows)**: Puedes hacer doble clic en el archivo [Iniciar_GroqExpress.bat](file://wsl.localhost/Ubuntu-24.04/home/imonclus/projects/groq-test/Iniciar_GroqExpress.bat) en la raíz del proyecto (o arrastrar una copia de este archivo a tu Escritorio de Windows) para arrancar el servidor y abrir el navegador automáticamente con un solo clic.
* **Arranque manual en WSL**:
```bash
source venv/bin/activate
uvicorn app:app --host 0.0.0.0 --port 8080
```
*(Alternativa sin activar entorno: `venv/bin/uvicorn app:app --host 0.0.0.0 --port 8080`)*

Luego, abre tu navegador web en Windows y accede a:
👉 **[http://localhost:8080](http://localhost:8080)**

* **Características**:
  * Selector interactivo de modelos en el panel lateral (con descripción del modelo).
  * Historial de chat animado con soporte para formato Markdown y bloques de código.
  * Indicador de tiempo de respuesta y velocidad de inferencia en tokens por segundo (t/s).
  * Modo oscuro con diseño premium glassmorphic y micro-animaciones fluidas.

### Interfaz 2: Consola Interactiva (CLI)
Para ejecutar el script directamente en la terminal:
```bash
source venv/bin/activate
python main.py
```
*(Alternativa sin activar entorno: `venv/bin/python main.py`)*
* **Características**:
  * Selección interactiva de modelo al arrancar (de las 4 opciones activas).
  * Bucle de conversación continuo en la terminal.
  * Comando de salida escribiendo `salir` o `exit`.

---

### Modelos Disponibles
Tanto la web como la consola soportan los siguientes modelos activos en la API de Groq:
1. **Llama 3.1 8B**: `llama-3.1-8b-instant` (Instantáneo / Muy rápido)
2. **Llama 3.3 70B**: `llama-3.3-70b-versatile` (Versátil / Más inteligente)
3. **Qwen 3 32B**: `qwen/qwen3-32b` (Alibaba / Excelente código y lógica)
4. **Llama 4 Scout 17B**: `meta-llama/llama-4-scout-17b-16e-instruct` (Meta / Experimental Llama 4)


**"Groq API pricing free tier"**

La API de Groq ofrece un plan de uso gratuito muy generoso (**Free Tier**), ideal para desarrollo y pruebas personales.

Aquí tienes los detalles clave sobre cómo funciona su gratuidad:

1. **No requiere tarjeta de crédito:** Puedes registrarte, crear una cuenta y generar tus claves de API sin tener que ingresar ningún método de pago.
2. **Límites de Uso (Rate Limits):** Aunque es gratuita, la API tiene restricciones de velocidad para evitar abusos. Estos límites dependen del modelo que utilices y se miden de tres formas:
   * **RPM** (Requests Per Minute): Número de peticiones por minuto.
   * **RPD** (Requests Per Day): Número de peticiones al día.
   * **TPM** (Tokens Per Minute): Número de tokens (palabras/caracteres) procesados por minuto.
3. **Suficiente para desarrollo:** Estos límites son lo suficientemente altos como para que puedas desarrollar aplicaciones completas, hacer pruebas y jugar con diferentes modelos (como Llama 3, Mixtral, Qwen, etc.) sin pagar nada.
4. **Opción de pago bajo demanda:** Si en el futuro necesitas un uso intensivo (por ejemplo, para lanzar una aplicación a producción con muchos usuarios), ofrecen un plan de pago por uso (**Developer Tier**) muy económico, donde pagas por cada millón de tokens consumidos.

Puedes consultar tus límites actuales en tiempo real entrando a tu panel de control en la [Consola de Groq (GroqCloud)](https://console.groq.com/).