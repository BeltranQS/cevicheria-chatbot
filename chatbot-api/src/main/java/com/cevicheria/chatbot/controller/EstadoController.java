
package com.cevicheria.chatbot.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api")
public class EstadoController {

    @GetMapping("/estado")
    public Map<String, String> verificarEstado() {

        return Map.of(
                "mensaje", "Backend de la cevichería funcionando correctamente",
                "estado", "OK"
        );
    }
}
