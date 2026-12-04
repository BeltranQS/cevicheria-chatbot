
package com.cevicheria.chatbot.controller;

import com.cevicheria.chatbot.dto.CambiarEstadoUsuarioDTO;
import com.cevicheria.chatbot.dto.CrearUsuarioDTO;
import com.cevicheria.chatbot.dto.UsuarioAdminDTO;
import com.cevicheria.chatbot.service.UsuarioAdminService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/usuarios")
@CrossOrigin(origins = "http://localhost:4200")
public class UsuarioController {

    private final UsuarioAdminService usuarioAdminService;

    public UsuarioController(UsuarioAdminService usuarioAdminService) {
        this.usuarioAdminService = usuarioAdminService;
    }

    // ==========================================
    // LISTAR USUARIOS
    // GET /api/usuarios
    // ==========================================

    @GetMapping
    public ResponseEntity<List<UsuarioAdminDTO>> listarUsuarios() {

        return ResponseEntity.ok(
                usuarioAdminService.listarUsuarios()
        );
    }

    // ==========================================
    // CREAR USUARIO
    // POST /api/usuarios
    // ==========================================

    @PostMapping
    public ResponseEntity<UsuarioAdminDTO> crearUsuario(
            @Valid @RequestBody CrearUsuarioDTO dto
    ) {

        UsuarioAdminDTO respuesta =
                usuarioAdminService.crearUsuario(dto);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(respuesta);
    }

    // ==========================================
    // CAMBIAR ESTADO
    // PATCH /api/usuarios/{id}/estado
    // ==========================================

    @PatchMapping("/{id}/estado")
    public ResponseEntity<UsuarioAdminDTO> cambiarEstado(
            @PathVariable Integer id,
            @Valid @RequestBody CambiarEstadoUsuarioDTO dto,
            Authentication authentication
    ) {

        UsuarioAdminDTO respuesta =
                usuarioAdminService.cambiarEstado(
                        id,
                        dto,
                        authentication.getName()
                );

        return ResponseEntity.ok(respuesta);
    }
}
