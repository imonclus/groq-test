// static/script.js

document.addEventListener("DOMContentLoaded", () => {
    // Referencias del DOM
    const modelSelector = document.getElementById("model-selector");
    const modelDescriptionText = document.getElementById("model-description-text");
    const statusDot = document.getElementById("status-dot");
    const statusText = document.getElementById("status-text");
    const headerModelName = document.getElementById("header-model-name");
    const clearChatBtn = document.getElementById("clear-chat-btn");
    const chatHistoryViewport = document.getElementById("chat-history-viewport");
    const welcomeMessageArea = document.getElementById("welcome-message-area");
    const messagesListWrapper = document.getElementById("messages-list-wrapper");
    const typingIndicatorWrapper = document.getElementById("typing-indicator-wrapper");
    const chatForm = document.getElementById("chat-form");
    const promptInputField = document.getElementById("prompt-input-field");
    const metricResponseTime = document.getElementById("metric-response-time");
    const metricTps = document.getElementById("metric-tps");

    let modelsData = [];
    let activeModelId = "";

    // Configuración de Marked (analizador de Markdown)
    if (typeof marked !== 'undefined') {
        marked.setOptions({
            gfm: true,
            breaks: true,
            headerIds: false,
            mangle: false
        });
    }

    // Inicialización de la Aplicación
    init();

    async function init() {
        // Cargar Modelos de la API
        const success = await loadModels();
        if (success) {
            updateConnectionStatus(true);
        } else {
            updateConnectionStatus(false);
        }

        // Eventos
        modelSelector.addEventListener("change", handleModelChange);
        chatForm.addEventListener("submit", handleFormSubmit);
        clearChatBtn.addEventListener("click", clearChat);

        // Permitir envío con Enter (sin Shift)
        promptInputField.addEventListener("keydown", (e) => {
            if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                chatForm.requestSubmit();
            }
        });

        // Auto-redimensionar el área de texto
        promptInputField.addEventListener("input", autoResizeInput);
    }

    // Cargar la lista de modelos de la API de FastAPI
    async function loadModels() {
        try {
            const response = await fetch("/api/models");
            if (!response.ok) throw new Error("Error al consultar la API de modelos.");
            
            const data = await response.json();
            modelsData = data.models;

            // Rellenar Selector
            modelSelector.innerHTML = "";
            modelsData.forEach(model => {
                const option = document.createElement("option");
                option.value = model.id;
                option.textContent = model.nombre;
                modelSelector.appendChild(option);
            });

            // Seleccionar por defecto el primero
            if (modelsData.length > 0) {
                activeModelId = modelsData[0].id;
                updateModelDisplay();
            }
            return true;
        } catch (error) {
            console.error("Error cargando modelos:", error);
            modelDescriptionText.textContent = "Error al conectar con la API. Verifica que el servidor FastAPI esté corriendo.";
            return false;
        }
    }

    // Manejar cambio de modelo seleccionado
    function handleModelChange(e) {
        activeModelId = e.target.value;
        updateModelDisplay();
    }

    // Actualizar la interfaz con los datos del modelo seleccionado
    function updateModelDisplay() {
        const selectedModel = modelsData.find(m => m.id === activeModelId);
        if (selectedModel) {
            modelDescriptionText.textContent = selectedModel.descripcion;
            headerModelName.textContent = selectedModel.nombre;
        }
    }

    // Actualizar el estado visual de conexión
    function updateConnectionStatus(isOnline) {
        statusDot.className = "dot"; // reset
        if (isOnline) {
            statusDot.classList.add("dot-online");
            statusText.textContent = "Conectado a la API";
        } else {
            statusDot.classList.add("dot-offline");
            statusText.textContent = "Error de Conexión";
        }
    }

    // Auto-redimensionar input de texto
    function autoResizeInput() {
        promptInputField.style.height = "auto";
        promptInputField.style.height = promptInputField.scrollHeight + "px";
    }

    // Enviar formulario (Pregunta a Groq)
    async function handleFormSubmit(e) {
        e.preventDefault();
        const prompt = promptInputField.value.trim();
        if (!prompt) return;

        // Ocultar pantalla de bienvenida
        welcomeMessageArea.classList.add("hidden");

        // Añadir mensaje del usuario en la pantalla
        appendMessage(prompt, "user");

        // Limpiar y resetear input
        promptInputField.value = "";
        promptInputField.style.height = "auto";

        // Desactivar UI mientras se espera la respuesta
        setLoadingState(true);

        try {
            const response = await fetch("/api/chat", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    prompt: prompt,
                    model: activeModelId
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || "Error en el servidor al procesar la solicitud.");
            }

            // Mostrar respuesta
            appendMessage(data.response, "assistant");

            // Mostrar métricas de rendimiento
            showMetrics(data.elapsed_time, data.tokens_per_second);

        } catch (error) {
            console.error("Error en chat:", error);
            appendMessage(`❌ **Error:** ${error.message}`, "assistant");
            hideMetrics();
        } finally {
            setLoadingState(false);
        }
    }

    // Añadir burbuja de mensaje en el viewport
    function appendMessage(text, sender) {
        const wrapper = document.createElement("div");
        wrapper.className = `message-wrapper ${sender}-msg-wrapper`;

        const avatar = document.createElement("div");
        avatar.className = `msg-avatar ${sender}-avatar`;
        avatar.textContent = sender === "user" ? "Tú" : "⚡";

        const bubble = document.createElement("div");
        bubble.className = "msg-content-bubble";

        if (sender === "assistant") {
            let processedText = text;
            let thinkContent = "";

            // Extraer bloque de razonamiento <think>...</think>
            const thinkRegex = /<think>([\s\S]*?)<\/think>/i;
            const match = processedText.match(thinkRegex);
            
            if (match) {
                thinkContent = match[1].trim();
                // Eliminar el bloque de think del texto principal
                processedText = processedText.replace(thinkRegex, "").trim();
            }

            let htmlOutput = "";

            // Si hay bloque de razonamiento, añadirlo maquetado con estilo premium
            if (thinkContent) {
                htmlOutput += `
                    <details class="think-container" open>
                        <summary class="think-summary"><span>🧠 Pensamiento interno / Razonamiento</span></summary>
                        <div class="think-content">${renderMarkdown(thinkContent)}</div>
                    </details>
                `;
            }

            // Renderizar el mensaje principal
            htmlOutput += renderMarkdown(processedText);
            bubble.innerHTML = htmlOutput;
        } else {
            bubble.textContent = text;
        }

        wrapper.appendChild(avatar);
        wrapper.appendChild(bubble);

        // Insertar justo antes del typing indicator
        messagesListWrapper.appendChild(wrapper);

        // Desplazarse al final
        scrollToBottom();
    }

    // Controlar el estado de carga
    function setLoadingState(isLoading) {
        if (isLoading) {
            typingIndicatorWrapper.classList.remove("hidden");
            promptInputField.disabled = true;
            document.getElementById("send-prompt-btn").disabled = true;
        } else {
            typingIndicatorWrapper.classList.add("hidden");
            promptInputField.disabled = false;
            document.getElementById("send-prompt-btn").disabled = false;
            promptInputField.focus();
        }
        scrollToBottom();
    }

    // Mostrar métricas de velocidad
    function showMetrics(time, tps) {
        metricResponseTime.querySelector("strong").textContent = `${time}s`;
        metricResponseTime.classList.remove("hidden");

        if (tps) {
            metricTps.querySelector("strong").textContent = `${tps} t/s`;
            metricTps.classList.remove("hidden");
        } else {
            metricTps.classList.add("hidden");
        }
    }

    // Ocultar barra de métricas
    function hideMetrics() {
        metricResponseTime.classList.add("hidden");
        metricTps.classList.add("hidden");
    }

    // Limpiar toda la conversación
    function clearChat() {
        messagesListWrapper.innerHTML = "";
        welcomeMessageArea.classList.remove("hidden");
        hideMetrics();
    }

    // Auto-scroll al final
    function scrollToBottom() {
        chatHistoryViewport.scrollTop = chatHistoryViewport.scrollHeight;
    }

    // Función global para los accesos directos (quick prompts)
    window.useQuickPrompt = function(promptText) {
        promptInputField.value = promptText;
        autoResizeInput();
        promptInputField.focus();
    };

    // Renderizado seguro de Markdown
    function renderMarkdown(text) {
        if (typeof marked !== 'undefined') {
            try {
                return marked.parse(text);
            } catch (err) {
                console.error("Error al parsear con marked:", err);
            }
        }
        // Fallback defensivo si marked no está disponible o falla
        return text.split('\n\n')
            .map(para => `<p>${escapeHTML(para.trim())}</p>`)
            .join('')
            .replace(/\n/g, '<br>');
    }

    // Escape de HTML
    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }
});
