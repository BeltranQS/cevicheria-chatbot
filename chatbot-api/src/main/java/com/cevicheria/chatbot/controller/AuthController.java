
package com.cevicheria.chatbot.controller;

import com.cevicheria.chatbot.dto.LoginRequestDTO;
import com.cevicheria.chatbot.dto.LoginResponseDTO;
import com.cevicheria.chatbot.dto.RegistroClienteDTO;
import com.cevicheria.chatbot.service.AuthService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:4200")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    // REGISTRO DE CLIENTES
    @PostMapping("/registro")
    public ResponseEntity<LoginResponseDTO> registrarCliente(
            @Valid @RequestBody RegistroClienteDTO dto) {

        LoginResponseDTO respuesta =
                authService.registrarCliente(dto);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(respuesta);
    }

    // INICIO DE SESIÓN PARA ADMINISTRADOR, PERSONAL Y CLIENTE
    @PostMapping("/login")
    public ResponseEntity<?> iniciarSesion(
            @Valid @RequestBody LoginRequestDTO dto) {

        try {
            LoginResponseDTO respuesta =
                    authService.iniciarSesion(dto);

            return ResponseEntity.ok(respuesta);

        } catch (AuthenticationException e) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body("Correo o contraseña incorrectos");
        }
    }
}
