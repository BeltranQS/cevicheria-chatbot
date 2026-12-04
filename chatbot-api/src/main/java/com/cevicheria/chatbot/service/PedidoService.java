
package com.cevicheria.chatbot.service;

import com.cevicheria.chatbot.dto.PedidoRequestDTO;
import com.cevicheria.chatbot.dto.DetalleRequestDTO;
import com.cevicheria.chatbot.dto.PedidoResponseDTO;

import com.cevicheria.chatbot.entity.Cliente;
import com.cevicheria.chatbot.entity.DetallePedido;
import com.cevicheria.chatbot.entity.Pedido;
import com.cevicheria.chatbot.entity.Producto;
import com.cevicheria.chatbot.entity.HistorialEstadoPedido;
import com.cevicheria.chatbot.entity.Usuario;

import com.cevicheria.chatbot.repository.ClienteRepository;
import com.cevicheria.chatbot.repository.DetallePedidoRepository;
import com.cevicheria.chatbot.repository.PedidoRepository;
import com.cevicheria.chatbot.repository.ProductoRepository;
import com.cevicheria.chatbot.repository.HistorialEstadoPedidoRepository;
import com.cevicheria.chatbot.repository.UsuarioRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Service
public class PedidoService {

    private final ClienteRepository clienteRepository;
    private final ProductoRepository productoRepository;
    private final PedidoRepository pedidoRepository;
    private final DetallePedidoRepository detallePedidoRepository;
    private final HistorialEstadoPedidoRepository historialRepository;
    private final UsuarioRepository usuarioRepository;

    public PedidoService(
            ClienteRepository clienteRepository,
            ProductoRepository productoRepository,
            PedidoRepository pedidoRepository,
            DetallePedidoRepository detallePedidoRepository,
            HistorialEstadoPedidoRepository historialRepository,
            UsuarioRepository usuarioRepository) {

        this.clienteRepository = clienteRepository;
        this.productoRepository = productoRepository;
        this.pedidoRepository = pedidoRepository;
        this.detallePedidoRepository = detallePedidoRepository;
        this.historialRepository = historialRepository;
        this.usuarioRepository = usuarioRepository;
    }

    // =====================================================
    // 1. REGISTRAR PEDIDO DEL CLIENTE AUTENTICADO
    // =====================================================

    @Transactional
    public Pedido registrarPedido(
            PedidoRequestDTO request,
            String correoAutenticado) {

        if (request == null) {
            throw new IllegalArgumentException(
                    "Los datos del pedido son obligatorios."
            );
        }

        if (correoAutenticado == null ||
                correoAutenticado.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Debe iniciar sesión para registrar un pedido."
            );
        }

        // Recuperar usuario autenticado.
        Usuario usuario = usuarioRepository
                .findByCorreoIgnoreCase(correoAutenticado)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Usuario autenticado no encontrado."
                ));

        // Verificar que tenga rol CLIENTE.
        if (usuario.getRol() == null ||
                !"CLIENTE".equalsIgnoreCase(usuario.getRol().getNombre())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Solo los clientes pueden registrar pedidos."
            );
        }

        if (!Boolean.TRUE.equals(usuario.getEstado())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "La cuenta del usuario está deshabilitada."
            );
        }

        // Obtener cliente vinculado a la cuenta.
        Cliente cliente = usuario.getCliente();

        if (cliente == null || cliente.getIdCliente() == null) {
            throw new IllegalArgumentException(
                    "La cuenta no tiene un cliente asociado."
            );
        }

        // Validar detalles del pedido.
        if (request.getDetalles() == null ||
                request.getDetalles().isEmpty()) {
            throw new IllegalArgumentException(
                    "El pedido debe contener al menos un producto."
            );
        }

        // Validar tipo de entrega.
        String tipoEntrega = request.getTipoEntrega();

        if (tipoEntrega == null || tipoEntrega.isBlank()) {
            throw new IllegalArgumentException(
                    "Debe seleccionar un tipo de entrega."
            );
        }

        tipoEntrega = tipoEntrega.trim().toUpperCase(Locale.ROOT);

        if (!tipoEntrega.equals("DELIVERY") &&
                !tipoEntrega.equals("RECOJO")) {
            throw new IllegalArgumentException(
                    "Tipo de entrega no válido. Use DELIVERY o RECOJO."
            );
        }

        // Validar dirección de entrega.
        if (tipoEntrega.equals("DELIVERY") &&
                (request.getDireccionEntrega() == null ||
                        request.getDireccionEntrega().isBlank())) {
            throw new IllegalArgumentException(
                    "Debe ingresar la dirección de entrega."
            );
        }

        // =================================================
        // CREAR PEDIDO
        // =================================================

        Pedido pedido = new Pedido();

        pedido.setIdCliente(cliente.getIdCliente());
        pedido.setIdUsuario(usuario.getIdUsuario());
        pedido.setFechaPedido(LocalDateTime.now());
        pedido.setFechaConfirmacion(null);
        pedido.setTipoEntrega(tipoEntrega);

        pedido.setDireccionEntrega(
                tipoEntrega.equals("DELIVERY")
                        ? request.getDireccionEntrega().trim()
                        : null
        );

        pedido.setObservacion(request.getObservacion());

        // El costo se asignará posteriormente.
        pedido.setCostoDelivery(BigDecimal.ZERO);
        pedido.setZonaDelivery(null);
        pedido.setFechaCotizacionDelivery(null);

        pedido.setEstado("PENDIENTE");
        pedido.setTotal(BigDecimal.ZERO);

        pedido = pedidoRepository.save(pedido);

        // =================================================
        // REGISTRAR ESTADO INICIAL
        // =================================================

        registrarHistorial(
                pedido,
                null,
                "PENDIENTE",
                "Registro inicial del pedido.",
                usuario.getNombre()
        );

        // =================================================
        // REGISTRAR DETALLES DEL PEDIDO
        // =================================================

        BigDecimal subtotalGeneral = BigDecimal.ZERO;
        List<DetallePedido> detalles = new ArrayList<>();

        for (DetalleRequestDTO item : request.getDetalles()) {

            if (item == null) {
                throw new IllegalArgumentException(
                        "Existe un detalle de pedido vacío."
                );
            }

            if (item.getIdProducto() == null) {
                throw new IllegalArgumentException(
                        "El identificador del producto es obligatorio."
                );
            }

            if (item.getCantidad() == null ||
                    item.getCantidad() <= 0) {
                throw new IllegalArgumentException(
                        "La cantidad debe ser mayor que cero."
                );
            }

            Producto producto = productoRepository
                    .findById(item.getIdProducto())
                    .orElseThrow(() ->
                            new IllegalArgumentException(
                                    "Producto no encontrado: "
                                            + item.getIdProducto()
                            )
                    );

            if (!Boolean.TRUE.equals(producto.getDisponible())) {
                throw new IllegalArgumentException(
                        "El producto no está disponible: "
                                + producto.getNombre()
                );
            }

            BigDecimal precio = producto.getPrecio();

            if (precio == null ||
                    precio.compareTo(BigDecimal.ZERO) < 0) {
                throw new IllegalArgumentException(
                        "El precio del producto no es válido: "
                                + producto.getNombre()
                );
            }

            BigDecimal subtotal = precio.multiply(
                    BigDecimal.valueOf(item.getCantidad())
            );

            DetallePedido detalle = new DetallePedido();

            detalle.setIdPedido(pedido.getIdPedido());
            detalle.setIdProducto(producto.getIdProducto());
            detalle.setNombreProducto(producto.getNombre());
            detalle.setCantidad(item.getCantidad());
            detalle.setPrecioUnitario(precio);
            detalle.setSubtotal(subtotal);
            detalle.setObservacion(item.getObservacion());

            detalles.add(detalle);
            subtotalGeneral = subtotalGeneral.add(subtotal);
        }

        detallePedidoRepository.saveAll(detalles);

        // Total inicial: productos.
        // El delivery se suma cuando se cotiza.
        pedido.setTotal(subtotalGeneral);

        return pedidoRepository.save(pedido);
    }

    // =====================================================
    // 2. COTIZAR DELIVERY
    // =====================================================

    @Transactional
    public Pedido cotizarDelivery(
            Long idPedido,
            String zonaDelivery,
            BigDecimal costoDelivery) {

        Pedido pedido = obtenerPedido(idPedido);

        if (!"DELIVERY".equalsIgnoreCase(pedido.getTipoEntrega())) {
            throw new IllegalArgumentException(
                    "Este pedido no corresponde a delivery."
            );
        }

        if (!"PENDIENTE".equalsIgnoreCase(pedido.getEstado())) {
            throw new IllegalArgumentException(
                    "Solo se puede cotizar un pedido pendiente."
            );
        }

        if (zonaDelivery == null || zonaDelivery.isBlank()) {
            throw new IllegalArgumentException(
                    "Debe seleccionar una zona de delivery."
            );
        }

        String zona = zonaDelivery.trim().toUpperCase(Locale.ROOT);

        List<String> zonasPermitidas = List.of(
                "CERCANO",
                "LEJANO",
                "MUY_LEJANO"
        );

        if (!zonasPermitidas.contains(zona)) {
            throw new IllegalArgumentException(
                    "Zona no válida. Use CERCANO, LEJANO o MUY_LEJANO."
            );
        }

        if (costoDelivery == null ||
                costoDelivery.compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException(
                    "El costo de delivery debe ser igual o mayor que cero."
            );
        }

        // Recuperar subtotal sin el costo anterior.
        BigDecimal subtotal = pedido.getTotal()
                .subtract(pedido.getCostoDelivery());

        if (subtotal.compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException(
                    "El subtotal del pedido no es válido."
            );
        }

        pedido.setZonaDelivery(zona);
        pedido.setCostoDelivery(costoDelivery);
        pedido.setFechaCotizacionDelivery(LocalDateTime.now());

        pedido.setTotal(subtotal.add(costoDelivery));

        return pedidoRepository.save(pedido);
    }

    // =====================================================
    // 3. LISTAR TODOS LOS PEDIDOS
    // =====================================================

    @Transactional(readOnly = true)
    public List<PedidoResponseDTO> listarPedidos() {

        List<Pedido> pedidos =
                pedidoRepository.findAllByOrderByFechaPedidoDesc();

        return pedidos.stream()
                .map(this::convertirPedidoDTO)
                .toList();
    }

    // =====================================================
    // 4. LISTAR PEDIDOS DEL CLIENTE AUTENTICADO
    // =====================================================

    @Transactional(readOnly = true)
    public List<PedidoResponseDTO> listarMisPedidos(
            String correoAutenticado) {

        Usuario usuario = obtenerUsuarioAutenticado(correoAutenticado);

        verificarRolCliente(usuario);

        Cliente cliente = usuario.getCliente();

        if (cliente == null || cliente.getIdCliente() == null) {
            throw new IllegalArgumentException(
                    "La cuenta no tiene un cliente asociado."
            );
        }

        return pedidoRepository
                .findByIdClienteOrderByFechaPedidoDesc(
                        cliente.getIdCliente()
                )
                .stream()
                .map(this::convertirPedidoDTO)
                .toList();
    }

    // =====================================================
    // 5. OBTENER PEDIDO POR ID
    // =====================================================

    @Transactional(readOnly = true)
    public Pedido obtenerPedido(Long idPedido) {

        return pedidoRepository.findById(idPedido)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Pedido no encontrado: " + idPedido
                        )
                );
    }

    // =====================================================
    // 6. OBTENER PEDIDO DTO
    // =====================================================

    @Transactional(readOnly = true)
    public PedidoResponseDTO obtenerPedidoDTO(Long idPedido) {

        Pedido pedido = obtenerPedido(idPedido);

        return convertirPedidoDTO(pedido);
    }

    // =====================================================
    // 7. VERIFICAR PROPIEDAD Y ACCESO AL PEDIDO
    // =====================================================

    @Transactional(readOnly = true)
    public void verificarAccesoPedido(
            Long idPedido,
            String correoAutenticado) {

        Usuario usuario = obtenerUsuarioAutenticado(correoAutenticado);

        if (usuario.getRol() == null) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "El usuario no tiene un rol asignado."
            );
        }

        String rol = usuario.getRol().getNombre();

        // Administrador y personal pueden consultar todos los pedidos.
        if ("ADMINISTRADOR".equalsIgnoreCase(rol) ||
                "PERSONAL".equalsIgnoreCase(rol)) {
            return;
        }

        // Los demás roles no tienen acceso.
        if (!"CLIENTE".equalsIgnoreCase(rol)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "No tienes permiso para consultar este pedido."
            );
        }

        Cliente cliente = usuario.getCliente();

        if (cliente == null || cliente.getIdCliente() == null) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "La cuenta no tiene un cliente asociado."
            );
        }

        Pedido pedido = obtenerPedido(idPedido);

        if (pedido.getIdCliente() == null ||
                !pedido.getIdCliente().equals(cliente.getIdCliente())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "No tienes permiso para consultar este pedido."
            );
        }
    }

    // =====================================================
    // 8. OBTENER USUARIO AUTENTICADO
    // =====================================================

    private Usuario obtenerUsuarioAutenticado(String correo) {

        if (correo == null || correo.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Debe iniciar sesión."
            );
        }

        return usuarioRepository
                .findByCorreoIgnoreCase(correo)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Usuario autenticado no encontrado."
                ));
    }

    // =====================================================
    // 9. VERIFICAR ROL CLIENTE
    // =====================================================

    private void verificarRolCliente(Usuario usuario) {

        if (usuario.getRol() == null ||
                !"CLIENTE".equalsIgnoreCase(usuario.getRol().getNombre())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Esta operación es exclusiva para clientes."
            );
        }

        if (!Boolean.TRUE.equals(usuario.getEstado())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "La cuenta del usuario está deshabilitada."
            );
        }
    }

    // =====================================================
    // 10. CONVERTIR PEDIDO A DTO
    // =====================================================

    @Transactional(readOnly = true)
    public PedidoResponseDTO convertirPedidoDTO(Pedido pedido) {

        PedidoResponseDTO dto = new PedidoResponseDTO();

        dto.setIdPedido(pedido.getIdPedido());
        dto.setIdCliente(pedido.getIdCliente());
        dto.setIdConversacion(pedido.getIdConversacion());
        dto.setIdUsuario(pedido.getIdUsuario());

        dto.setFechaPedido(pedido.getFechaPedido());
        dto.setFechaConfirmacion(pedido.getFechaConfirmacion());

        dto.setTipoEntrega(pedido.getTipoEntrega());
        dto.setDireccionEntrega(pedido.getDireccionEntrega());
        dto.setObservacion(pedido.getObservacion());

        dto.setCostoDelivery(pedido.getCostoDelivery());
        dto.setTotal(pedido.getTotal());

        dto.setZonaDelivery(pedido.getZonaDelivery());
        dto.setFechaCotizacionDelivery(
                pedido.getFechaCotizacionDelivery()
        );

        dto.setEstado(pedido.getEstado());

        if (pedido.getIdCliente() != null) {

            Cliente cliente = clienteRepository
                    .findById(pedido.getIdCliente())
                    .orElse(null);

            if (cliente != null) {
                dto.setNombreCliente(cliente.getNombre());
                dto.setTelefonoCliente(cliente.getTelefono());
                dto.setCorreoCliente(cliente.getCorreo());
            }
        }

        return dto;
    }

    // =====================================================
    // 11. OBTENER DETALLES DEL PEDIDO
    // =====================================================

    @Transactional(readOnly = true)
    public List<DetallePedido> obtenerDetalles(Long idPedido) {

        obtenerPedido(idPedido);

        return detallePedidoRepository.findByIdPedido(idPedido);
    }

    // =====================================================
    // 12. ACTUALIZAR ESTADO DEL PEDIDO
    // =====================================================

    @Transactional
    public Pedido actualizarEstado(Long idPedido, String nuevoEstado) {

        Pedido pedido = obtenerPedido(idPedido);

        if (nuevoEstado == null || nuevoEstado.isBlank()) {
            throw new IllegalArgumentException(
                    "El estado es obligatorio."
            );
        }

        String estadoActual = pedido.getEstado()
                .trim()
                .toUpperCase(Locale.ROOT);

        String estadoNuevo = nuevoEstado.trim().toUpperCase(Locale.ROOT);

        List<String> estadosPermitidos = List.of(
                "PENDIENTE",
                "CONFIRMADO",
                "PREPARANDO",
                "LISTO",
                "ENTREGADO",
                "CANCELADO"
        );

        if (!estadosPermitidos.contains(estadoNuevo)) {
            throw new IllegalArgumentException(
                    "Estado de pedido no válido."
            );
        }

        if ("ENTREGADO".equals(estadoActual)) {
            throw new IllegalArgumentException(
                    "No se puede modificar un pedido que ya fue entregado."
            );
        }

        if ("CANCELADO".equals(estadoActual)) {
            throw new IllegalArgumentException(
                    "No se puede modificar un pedido que ya fue cancelado."
            );
        }

        if (estadoActual.equals(estadoNuevo)) {
            return pedido;
        }

        List<String> siguientesEstados;

        switch (estadoActual) {

            case "PENDIENTE":
                siguientesEstados = List.of(
                        "CONFIRMADO",
                        "CANCELADO"
                );
                break;

            case "CONFIRMADO":
                siguientesEstados = List.of(
                        "PREPARANDO",
                        "CANCELADO"
                );
                break;

            case "PREPARANDO":
                siguientesEstados = List.of(
                        "LISTO"
                );
                break;

            case "LISTO":
                siguientesEstados = List.of(
                        "ENTREGADO"
                );
                break;

            default:
                throw new IllegalArgumentException(
                        "No se puede cambiar el estado actual del pedido."
                );
        }

        if (!siguientesEstados.contains(estadoNuevo)) {
            throw new IllegalArgumentException(
                    "Transición no permitida: "
                            + estadoActual + " → " + estadoNuevo
            );
        }

        // Delivery debe tener cotización antes de confirmarse.
        if ("CONFIRMADO".equals(estadoNuevo)
                && "DELIVERY".equalsIgnoreCase(pedido.getTipoEntrega())) {

            if (pedido.getFechaCotizacionDelivery() == null
                    || pedido.getZonaDelivery() == null
                    || pedido.getCostoDelivery() == null) {

                throw new IllegalArgumentException(
                        "Primero debe registrar la zona y el costo del delivery."
                );
            }
        }

        if ("CONFIRMADO".equals(estadoNuevo)
                && pedido.getFechaConfirmacion() == null) {

            pedido.setFechaConfirmacion(LocalDateTime.now());
        }

        String estadoAnterior = estadoActual;

        pedido.setEstado(estadoNuevo);

        Pedido pedidoActualizado = pedidoRepository.save(pedido);

        registrarHistorial(
                pedidoActualizado,
                estadoAnterior,
                estadoNuevo,
                "Cambio de estado realizado desde el panel administrativo.",
                "Personal administrativo"
        );

        return pedidoActualizado;
    }

    // =====================================================
    // 13. REGISTRAR HISTORIAL DE ESTADOS
    // =====================================================

    private void registrarHistorial(
            Pedido pedido,
            String estadoAnterior,
            String estadoNuevo,
            String observacion,
            String usuarioAccion) {

        HistorialEstadoPedido historial = new HistorialEstadoPedido();

        historial.setIdPedido(pedido.getIdPedido());
        historial.setEstadoAnterior(estadoAnterior);
        historial.setEstadoNuevo(estadoNuevo);
        historial.setFechaCambio(LocalDateTime.now());

        historial.setIdUsuario(pedido.getIdUsuario());
        historial.setUsuarioAccion(usuarioAccion);
        historial.setObservacion(observacion);

        historialRepository.save(historial);
    }

    // =====================================================
    // 14. OBTENER HISTORIAL DE UN PEDIDO
    // =====================================================

    @Transactional(readOnly = true)
    public List<HistorialEstadoPedido> obtenerHistorial(Long idPedido) {

        obtenerPedido(idPedido);

        return historialRepository
                .findByIdPedidoOrderByFechaCambioDesc(idPedido);
    }
}
