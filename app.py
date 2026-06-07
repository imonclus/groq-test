# app.py
import os
import time
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse
from pydantic import BaseModel
from groq import AsyncGroq
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(
    title="Groq Desktop Client API",
    description="Backend API to interact with Groq models from local web UI.",
    version="1.0.0"
)

# Lista de modelos soportados por el cliente
MODELOS = [
    {"id": "llama-3.1-8b-instant", "nombre": "Llama 3.1 8B", "descripcion": "Instantáneo y ultra-rápido, ideal para tareas sencillas y respuestas rápidas."},
    {"id": "llama-3.3-70b-versatile", "nombre": "Llama 3.3 70B", "descripcion": "Versátil e inteligente, ideal para razonamiento complejo y tareas exhaustivas."},
    {"id": "qwen/qwen3-32b", "nombre": "Qwen 3 32B", "descripcion": "Modelo avanzado de Alibaba, excelente para código de programación y lógica matemática."},
    {"id": "meta-llama/llama-4-scout-17b-16e-instruct", "nombre": "Llama 4 Scout 17B", "descripcion": "Modelo experimental de nueva generación de Meta (Llama 4 Preview)."}
]

# Obtener clave API
api_key = os.getenv("GROQ_API_KEY")
if not api_key:
    print("WARNING: GROQ_API_KEY no encontrada en las variables de entorno.")

client = AsyncGroq(api_key=api_key)

class ChatRequest(BaseModel):
    prompt: str
    model: str

@app.get("/api/models")
async def get_models():
    """
    Devuelve la lista de modelos soportados.
    """
    return {"models": MODELOS}

@app.post("/api/chat")
async def chat(request: ChatRequest):
    """
    Envía un prompt a la API de Groq y devuelve la respuesta junto a metadatos de rendimiento.
    """
    if not request.prompt.strip():
        raise HTTPException(status_code=400, detail="El prompt no puede estar vacío.")

    # Validar que el modelo esté en la lista soportada
    if not any(m["id"] == request.model for m in MODELOS):
        raise HTTPException(status_code=400, detail="Modelo no soportado.")

    start_time = time.time()
    try:
        completion = await client.chat.completions.create(
            model=request.model,
            messages=[
                {
                    "role": "user",
                    "content": request.prompt,
                }
            ],
        )
        elapsed_time = time.time() - start_time
        response_text = completion.choices[0].message.content
        
        # Calcular tokens por segundo
        tokens_per_second = None
        if completion.usage:
            completion_tokens = completion.usage.completion_tokens
            if elapsed_time > 0:
                tokens_per_second = round(completion_tokens / elapsed_time, 2)

        return {
            "response": response_text,
            "elapsed_time": round(elapsed_time, 3),
            "tokens_per_second": tokens_per_second,
            "model_used": request.model
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error al conectar con la API de Groq: {str(e)}")

# Montar el directorio static
static_dir = os.path.join(os.path.dirname(__file__), "static")
if not os.path.exists(static_dir):
    os.makedirs(static_dir)

app.mount("/", StaticFiles(directory=static_dir, html=True), name="static")
