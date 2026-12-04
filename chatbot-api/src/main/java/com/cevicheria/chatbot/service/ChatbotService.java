
package com.cevicheria.chatbot.service;

import com.cevicheria.chatbot.dto.ChatMensajeResponse;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.util.List;
import java.util.Map;

@Service
public class ChatbotService {

    private final RestClient ollamaClient;
    private final ProductoCatalogoService productoCatalogoService;
    private final String modelo;

    // ==========================================
    // CONSTRUCTOR
    // ==========================================
    public ChatbotService(
            RestClient.Builder builder,
            ProductoCatalogoService productoCatalogoService,
            @Value("${ollama.url:http://localhost:11434}") String ollamaUrl,
            @Value("${ollama.model:qwen2.5:3b}") String modelo) {

        this.ollamaClient = builder
                .baseUrl(ollamaUrl)
                .build();

        this.productoCatalogoService = productoCatalogoService;
        this.modelo = modelo;
    }

    // ==========================================
    // RESPONDER MENSAJE DEL CLIENTE
    // ==========================================
    public ChatMensajeResponse responder(String mensaje) {

        if (mensaje == null || mensaje.isBlank()) {
            throw new IllegalArgumentException(
                    "El mensaje no puede estar vacío."
            );
        }

        // ==========================================
        // 1. CONSULTAR CATÁLOGO DE POSTGRESQL
        // ==========================================
        String catalogo = productoCatalogoService
                .obtenerCatalogoParaChatbot();

        // ==========================================
        // 2. INSTRUCCIONES PARA OLLAMA
        // ==========================================
        String instrucciones = """
                Eres el asistente virtual oficial de Saulito el Dulce,
                una cevichería peruana.

                Tu objetivo es brindar atención amable y ayudar
                a los clientes a conocer los productos y realizar
                sus pedidos.

                FUNCIONES PRINCIPALES:

                1. Saludar cordialmente a los clientes.
                2. Informar sobre los platos disponibles.
                3. Explicar las características de los productos.
                4. Informar los precios de los platos.
                5. Recomendar productos del catálogo.
                6. Orientar al cliente durante la elaboración
                   de un pedido.

                REGLAS OBLIGATORIAS:

                - Responde siempre en español.
                - Utiliza un lenguaje amable, natural y profesional.
                - Utiliza exclusivamente la información del catálogo
                  proporcionado.
                - Respeta exactamente los nombres de los productos.
                - Respeta los precios registrados en PostgreSQL.
                - No inventes productos, precios, ingredientes
                  ni promociones.
                - No menciones productos que no aparecen
                  en el catálogo.
                - Si preguntan por un producto que no existe
                  en el catálogo, informa que no está disponible.
                - Si preguntan por precios, utiliza los precios
                  registrados en el catálogo.
                - Si solicitan recomendaciones, recomienda
                  únicamente productos disponibles.
                - Si no tienes información suficiente,
                  indícalo claramente.
                - No inventes horarios ni direcciones.
                - No confirmes pagos ni pedidos por tu cuenta.
                - No afirmes que un pedido está registrado
                  si todavía no se ha guardado en el sistema.
                - Antes de finalizar un pedido, solicita
                  al cliente revisar los detalles.

                CATÁLOGO ACTUAL DE SAULITO EL DULCE:

                %s

                IMPORTANTE:
                El catálogo anterior es la fuente de información
                para responder preguntas sobre productos,
                categorías, descripciones y precios.
                """.formatted(catalogo);

        // ==========================================
        // 3. CONSTRUIR SOLICITUD PARA OLLAMA
        // ==========================================
        Map<String, Object> cuerpo = Map.of(
                "model", modelo,
                "messages", List.of(
                        Map.of(
                                "role", "system",
                                "content", instrucciones
                        ),
                        Map.of(
                                "role", "user",
                                "content", mensaje
                        )
                ),
                "stream", false
        );

        // ==========================================
        // 4. ENVIAR SOLICITUD A OLLAMA
        // ==========================================
        try {

            OllamaResponse respuesta = ollamaClient.post()
                    .uri("/api/chat")
                    .contentType(MediaType.APPLICATION_JSON)
                    .accept(MediaType.APPLICATION_JSON)
                    .body(cuerpo)
                    .retrieve()
                    .body(OllamaResponse.class);

            // ==========================================
            // 5. EXTRAER RESPUESTA DEL MODELO
            // ==========================================
            String texto = "";

            if (respuesta != null &&
                    respuesta.message() != null &&
                    respuesta.message().content() != null) {

                texto = respuesta.message().content();
            }

            if (texto.isBlank()) {
                throw new IllegalStateException(
                        "Ollama no devolvió una respuesta válida."
                );
            }

            // ==========================================
            // 6. DEVOLVER RESPUESTA AL CONTROLADOR
            // ==========================================
            return new ChatMensajeResponse(texto);

        } catch (RestClientException e) {

            throw new IllegalStateException(
                    "No se pudo conectar con Ollama. " +
                            "Verifica que esté ejecutándose en " +
                            "http://localhost:11434",
                    e
            );
        }
    }

    // ==========================================
    // DTO INTERNO PARA RESPUESTA DE OLLAMA
    // ==========================================
    private record OllamaResponse(
            OllamaMessage message
    ) {}

    private record OllamaMessage(
            String role,
            String content
    ) {}

}
