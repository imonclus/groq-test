# main.py
import os
import asyncio
from groq import AsyncGroq
from dotenv import load_dotenv

# Carga las variables de entorno del archivo .env
load_dotenv()

# Inicializa el cliente asíncrono de Groq
client = AsyncGroq()

# Lista de modelos soportados
MODELOS = {
    "1": {"id": "llama-3.1-8b-instant", "nombre": "Llama 3.1 8B (Instantáneo / Muy rápido)"},
    "2": {"id": "llama-3.3-70b-versatile", "nombre": "Llama 3.3 70B (Versátil / Más inteligente)"},
    "3": {"id": "qwen/qwen3-32b", "nombre": "Qwen 3 32B (Alibaba / Excelente código y lógica)"},
    "4": {"id": "meta-llama/llama-4-scout-17b-16e-instruct", "nombre": "Llama 4 Scout 17B (Meta / Experimental Llama 4)"}
}

async def obtener_respuesta(prompt: str, modelo: str) -> str:
    """
    Envía un mensaje a la API de Groq usando el modelo seleccionado y devuelve la respuesta.
    """
    try:
        completion = await client.chat.completions.create(
            model=modelo,
            messages=[
                {
                    "role": "user",
                    "content": prompt,
                }
            ],
        )
        return completion.choices[0].message.content
    except Exception as e:
        return f"Error al comunicarse con Groq: {e}"

def seleccionar_modelo() -> str:
    print("=== Modelos disponibles en Groq ===")
    for key, info in MODELOS.items():
        print(f"[{key}] {info['nombre']} ({info['id']})")
    
    seleccion = input("\nSelecciona un modelo [1-4] (Por defecto 1: Llama 3.1 8B): ").strip()
    if seleccion in MODELOS:
        return MODELOS[seleccion]["id"]
    else:
        print("Opción no válida. Usando modelo por defecto (Llama 3.1 8B).")
        return MODELOS["1"]["id"]

async def main():
    if not os.getenv("GROQ_API_KEY"):
        print("Error: No se encontró la variable GROQ_API_KEY en el archivo .env o en el entorno.")
        return

    # Selección de modelo
    modelo_seleccionado = seleccionar_modelo()
    print(f"\n🚀 Usando el modelo: {modelo_seleccionado}")
    print("Escribe tu pregunta o escribe 'salir' o 'exit' para terminar.\n")

    while True:
        try:
            prompt = input("Tú: ").strip()
            
            if not prompt:
                continue
                
            if prompt.lower() in ["salir", "exit"]:
                print("¡Hasta luego!")
                break
                
            print(f"Obteniendo respuesta de {modelo_seleccionado}...")
            respuesta = await obtener_respuesta(prompt, modelo_seleccionado)
            print(f"\nAsistente:\n{respuesta}\n" + "-"*40 + "\n")
            
        except (KeyboardInterrupt, EOFError):
            print("\n¡Hasta luego!")
            break

if __name__ == "__main__":
    asyncio.run(main())


