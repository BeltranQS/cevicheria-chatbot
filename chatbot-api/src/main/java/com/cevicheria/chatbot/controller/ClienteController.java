
package com.cevicheria.chatbot.controller;

import com.cevicheria.chatbot.dto.ClientePerfilDTO;
import com.cevicheria.chatbot.entity.Cliente;
import com.cevicheria.chatbot.service.ClienteService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.security.core.Authentication;

import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/clientes")
@CrossOrigin(origins = "http://localhost:4200")
public class ClienteController {

    private final ClienteService clienteService;

    // =========================================
    // CONSTRUCTOR
    // =========================================

    public ClienteController(ClienteService clienteService) {
        this.clienteService = clienteService;
    }

    // =========================================
    // 1. LISTAR Y BUSCAR CLIENTES
    // GET /api/clientes
    // GET /api/clientes?buscar=juan
    // =========================================

    @GetMapping
    public ResponseEntity<List<Cliente>> listarClientes(
            @RequestParam(required = false) String buscar) {

        List<Cliente> clientes =
                clienteService.buscarClientes(buscar);

        return ResponseEntity.ok(clientes);
    }

    // =========================================
    // 2. OBTENER PERFIL DEL CLIENTE AUTENTICADO
    // GET /api/clientes/mi-perfil
    // =========================================

    @GetMapping("/mi-perfil")
    public ResponseEntity<?> obtenerMiPerfil(
            Authentication authentication) {

        try {

            // Verificar autenticación
            if (authentication == null ||
                    !authentication.isAuthenticated()) {

                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of(
                                "mensaje",
                                "Debe iniciar sesión para consultar su perfil."
                        ));
            }

            // Obtener correo del usuario autenticado
            String correo = authentication.getName();

            // Consultar perfil mediante DTO
            ClientePerfilDTO perfil =
                    clienteService.obtenerMiPerfil(correo);

            return ResponseEntity.ok(perfil);

        } catch (IllegalArgumentException e) {

            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of(
                            "mensaje",
                            e.getMessage()
                    ));
        }
    }

    // =========================================
    // 3. OBTENER CLIENTE POR ID
    // GET /api/clientes/{id}
    // =========================================

    @GetMapping("/{id}")
    public ResponseEntity<?> obtenerCliente(
            @PathVariable Integer id) {

        try {

            Cliente cliente =
                    clienteService.obtenerCliente(id);

            return ResponseEntity.ok(cliente);

        } catch (IllegalArgumentException e) {

            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of(
                            "mensaje",
                            e.getMessage()
                    ));
        }
    }

    // =========================================
    // 4. HISTORIAL DE PEDIDOS DEL CLIENTE
    // GET /api/clientes/{id}/pedidos
    // =========================================

    @GetMapping("/{id}/pedidos")
    public ResponseEntity<?> obtenerHistorialPedidos(
            @PathVariable Integer id) {

        try {

            return ResponseEntity.ok(
                    clienteService.obtenerHistorialPedidos(id)
            );

        } catch (IllegalArgumentException e) {

            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of(
                            "mensaje",
                            e.getMessage()
                    ));
        }
    }

    // =========================================
    // 5. ACTUALIZAR CLIENTE
    // PUT /api/clientes/{id}
    // =========================================

    @PutMapping("/{id}")
    public ResponseEntity<?> actualizarCliente(
            @PathVariable Integer id,
            @RequestBody Map<String, String> datos) {

        try {

            Cliente cliente = clienteService.actualizarCliente(
                    id,
                    datos.get("nombre"),
                    datos.get("telefono"),
                    datos.get("correo")
            );

            return ResponseEntity.ok(cliente);

        } catch (IllegalArgumentException e) {

            HttpStatus status =
                    e.getMessage().startsWith("Cliente no encontrado")
                            ? HttpStatus.NOT_FOUND
                            : HttpStatus.BAD_REQUEST;

            return ResponseEntity.status(status)
                    .body(Map.of(
                            "mensaje",
                            e.getMessage()
                    ));
        }
    }
}
