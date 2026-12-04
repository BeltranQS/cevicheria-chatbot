package com.cevicheria.chatbot.controller;

import com.cevicheria.chatbot.dto.ChatMensajeRequest;
import com.cevicheria.chatbot.dto.ChatMensajeResponse;
import com.cevicheria.chatbot.service.ChatbotService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/chatbot")
@CrossOrigin(origins = "http://localhost:4200")
public class ChatbotController {

    private final ChatbotService chatbotService;

    public ChatbotController(ChatbotService chatbotService) {
        this.chatbotService = chatbotService;
    }

    @PostMapping("/mensaje")
    public ChatMensajeResponse enviarMensaje(
            @Valid @RequestBody ChatMensajeRequest request) {

        return chatbotService.responder(request.mensaje());
    }
}