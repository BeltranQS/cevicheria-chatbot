
package com.cevicheria.chatbot.controller;

import com.cevicheria.chatbot.dto.PedidoRequestDTO;
import com.cevicheria.chatbot.dto.PedidoResponseDTO;
import com.cevicheria.chatbot.entity.Pedido;
import com.cevicheria.chatbot.entity.HistorialEstadoPedido;
import com.cevicheria.chatbot.service.PedidoService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/pedidos")
@CrossOrigin(origins = "http://localhost:4200")
public class PedidoController {

    private final PedidoService pedidoService;

    public PedidoController(PedidoService pedidoService) {
        this.pedidoService = pedidoService;
    }

    // =====================================================
    // 1. REGISTRAR PEDIDO DEL CLIENTE AUTENTICADO
    // =====================================================

    @PostMapping("/registrar")
    public ResponseEntity<?> registrarPedido(
            @RequestBody PedidoRequestDTO request,
            Authentication authentication) {

        try {

            if (authentication == null ||
                    !authentication.isAuthenticated()) {

                return ResponseEntity
                        .status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of(
                                "mensaje",
                                "Debe iniciar sesión para registrar un pedido."
                        ));
            }

            Pedido pedido = pedidoService.registrarPedido(
                    request,
                    authentication.getName()
            );

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(pedidoService.convertirPedidoDTO(pedido));

        } catch (IllegalArgumentException e) {

            return ResponseEntity
                    .badRequest()
                    .body(Map.of("mensaje", e.getMessage()));

        } catch (Exception e) {

            e.printStackTrace();

            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of(
                            "mensaje",
                            "Error al registrar el pedido."
                    ));
        }
    }

    // =====================================================
    // 2. LISTAR TODOS LOS PEDIDOS
    // ADMINISTRADOR Y PERSONAL
    // =====================================================

    @GetMapping
    public ResponseEntity<?> listarPedidos() {

        return ResponseEntity.ok(
                pedidoService.listarPedidos()
        );
    }

    // =====================================================
    // 3. LISTAR PEDIDOS DEL CLIENTE AUTENTICADO
    // =====================================================

    @GetMapping("/mis-pedidos")
    public ResponseEntity<?> listarMisPedidos(
            Authentication authentication) {

        try {

            if (authentication == null ||
                    !authentication.isAuthenticated()) {

                return ResponseEntity
                        .status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of(
                                "mensaje",
                                "Debe iniciar sesión."
                        ));
            }

            List<PedidoResponseDTO> pedidos =
                    pedidoService.listarMisPedidos(
                            authentication.getName()
                    );

            return ResponseEntity.ok(pedidos);

        } catch (IllegalArgumentException e) {

            return ResponseEntity
                    .badRequest()
                    .body(Map.of("mensaje", e.getMessage()));
        }
    }

    // =====================================================
    // 4. BUSCAR PEDIDO POR ID
    // CLIENTE: SOLO SUS PEDIDOS
    // ADMINISTRADOR Y PERSONAL: TODOS
    // =====================================================

    @GetMapping("/{id}")
    public ResponseEntity<?> obtenerPedido(
            @PathVariable Long id,
            Authentication authentication) {

        try {

            if (authentication == null ||
                    !authentication.isAuthenticated()) {

                return ResponseEntity
                        .status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of(
                                "mensaje",
                                "Debe iniciar sesión."
                        ));
            }

            // Verificar que el pedido pertenezca al cliente
            // o que el usuario tenga rol administrativo.
            pedidoService.verificarAccesoPedido(
                    id,
                    authentication.getName()
            );

            PedidoResponseDTO respuesta =
                    pedidoService.obtenerPedidoDTO(id);

            return ResponseEntity.ok(respuesta);

        } catch (IllegalArgumentException e) {

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(Map.of("mensaje", e.getMessage()));
        }
    }

    // =====================================================
    // 5. OBTENER DETALLES DEL PEDIDO
    // =====================================================

    @GetMapping("/{id}/detalles")
    public ResponseEntity<?> obtenerDetalles(
            @PathVariable Long id,
            Authentication authentication) {

        try {

            if (authentication == null ||
                    !authentication.isAuthenticated()) {

                return ResponseEntity
                        .status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of(
                                "mensaje",
                                "Debe iniciar sesión."
                        ));
            }

            pedidoService.verificarAccesoPedido(
                    id,
                    authentication.getName()
            );

            return ResponseEntity.ok(
                    pedidoService.obtenerDetalles(id)
            );

        } catch (IllegalArgumentException e) {

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(Map.of("mensaje", e.getMessage()));
        }
    }

    // =====================================================
    // 6. COTIZAR DELIVERY
    // ADMINISTRADOR Y PERSONAL
    // =====================================================

    @PutMapping("/{id}/delivery")
    public ResponseEntity<?> cotizarDelivery(
            @PathVariable Long id,
            @RequestBody Map<String, Object> datos) {

        try {

            if (datos == null) {
                throw new IllegalArgumentException(
                        "Los datos de delivery son obligatorios."
                );
            }

            String zonaDelivery = datos.get("zonaDelivery") != null
                    ? datos.get("zonaDelivery").toString()
                    : null;

            Object costoRecibido = datos.get("costoDelivery");

            if (costoRecibido == null) {
                throw new IllegalArgumentException(
                        "Debe ingresar el costo de delivery."
                );
            }

            BigDecimal costoDelivery;

            try {

                costoDelivery = new BigDecimal(
                        costoRecibido.toString()
                );

            } catch (NumberFormatException e) {

                throw new IllegalArgumentException(
                        "El costo de delivery debe ser un importe numérico válido."
                );
            }

            Pedido pedido = pedidoService.cotizarDelivery(
                    id,
                    zonaDelivery,
                    costoDelivery
            );

            return ResponseEntity.ok(
                    pedidoService.convertirPedidoDTO(pedido)
            );

        } catch (IllegalArgumentException e) {

            return ResponseEntity
                    .badRequest()
                    .body(Map.of("mensaje", e.getMessage()));

        } catch (Exception e) {

            e.printStackTrace();

            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of(
                            "mensaje",
                            "Error al registrar el costo de delivery."
                    ));
        }
    }

    // =====================================================
    // 7. ACTUALIZAR ESTADO DEL PEDIDO
    // ADMINISTRADOR Y PERSONAL
    // =====================================================

    @PutMapping("/{id}/estado")
    public ResponseEntity<?> actualizarEstado(
            @PathVariable Long id,
            @RequestBody Map<String, String> datos) {

        try {

            Pedido pedido = pedidoService.actualizarEstado(
                    id,
                    datos != null ? datos.get("estado") : null
            );

            return ResponseEntity.ok(
                    pedidoService.convertirPedidoDTO(pedido)
            );

        } catch (IllegalArgumentException e) {

            HttpStatus status = e.getMessage().startsWith(
                    "Pedido no encontrado"
            )
                    ? HttpStatus.NOT_FOUND
                    : HttpStatus.BAD_REQUEST;

            return ResponseEntity
                    .status(status)
                    .body(Map.of("mensaje", e.getMessage()));

        } catch (Exception e) {

            e.printStackTrace();

            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of(
                            "mensaje",
                            "Error al actualizar el estado del pedido."
                    ));
        }
    }

    // =====================================================
    // 8. OBTENER HISTORIAL DE UN PEDIDO
    // =====================================================

    @GetMapping("/{id}/historial")
    public ResponseEntity<?> obtenerHistorial(
            @PathVariable Long id,
            Authentication authentication) {

        try {

            if (authentication == null ||
                    !authentication.isAuthenticated()) {

                return ResponseEntity
                        .status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of(
                                "mensaje",
                                "Debe iniciar sesión."
                        ));
            }

            pedidoService.verificarAccesoPedido(
                    id,
                    authentication.getName()
            );

            List<HistorialEstadoPedido> historial =
                    pedidoService.obtenerHistorial(id);

            return ResponseEntity.ok(historial);

        } catch (IllegalArgumentException e) {

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(Map.of("mensaje", e.getMessage()));

        } catch (Exception e) {

            e.printStackTrace();

            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of(
                            "mensaje",
                            "Error al consultar el historial del pedido."
                    ));
        }
    }
}
