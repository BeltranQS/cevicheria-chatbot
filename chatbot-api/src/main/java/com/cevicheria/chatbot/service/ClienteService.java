
package com.cevicheria.chatbot.service;

import com.cevicheria.chatbot.dto.ClientePerfilDTO;

import com.cevicheria.chatbot.entity.Cliente;
import com.cevicheria.chatbot.entity.Pedido;
import com.cevicheria.chatbot.entity.Usuario;

import com.cevicheria.chatbot.repository.ClienteRepository;
import com.cevicheria.chatbot.repository.PedidoRepository;
import com.cevicheria.chatbot.repository.UsuarioRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.regex.Pattern;

@Service
public class ClienteService {

    private final ClienteRepository clienteRepository;
    private final PedidoRepository pedidoRepository;
    private final UsuarioRepository usuarioRepository;

    // =========================================
    // PATRONES DE VALIDACIÓN
    // =========================================

    private static final Pattern TELEFONO_PATTERN =
            Pattern.compile("^9[0-9]{8}$");

    private static final Pattern CORREO_PATTERN =
            Pattern.compile(
                    "^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$"
            );

    // =========================================
    // CONSTRUCTOR
    // =========================================

    public ClienteService(
            ClienteRepository clienteRepository,
            PedidoRepository pedidoRepository,
            UsuarioRepository usuarioRepository) {

        this.clienteRepository = clienteRepository;
        this.pedidoRepository = pedidoRepository;
        this.usuarioRepository = usuarioRepository;
    }

    // =========================================
    // 1. LISTAR CLIENTES
    // =========================================

    @Transactional(readOnly = true)
    public List<Cliente> listarClientes() {

        return clienteRepository.findAllByOrderByFechaRegistroDesc();
    }

    // =========================================
    // 2. BUSCAR CLIENTES
    // =========================================

    @Transactional(readOnly = true)
    public List<Cliente> buscarClientes(String buscar) {

        if (buscar == null || buscar.isBlank()) {
            return listarClientes();
        }

        return clienteRepository.buscarClientes(buscar.trim());
    }

    // =========================================
    // 3. OBTENER CLIENTE POR ID
    // =========================================

    @Transactional(readOnly = true)
    public Cliente obtenerCliente(Integer idCliente) {

        return clienteRepository.findById(idCliente)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Cliente no encontrado: " + idCliente
                        )
                );
    }

    // =========================================
    // 4. OBTENER PERFIL DEL CLIENTE AUTENTICADO
    // GET /api/clientes/mi-perfil
    // =========================================

    @Transactional(readOnly = true)
    public ClientePerfilDTO obtenerMiPerfil(String correo) {

        // Buscar usuario autenticado por correo
        Usuario usuario = usuarioRepository
                .findByCorreoIgnoreCase(correo)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Usuario autenticado no encontrado."
                        )
                );

        // Verificar que tenga un cliente asociado
        if (usuario.getCliente() == null) {

            throw new IllegalArgumentException(
                    "El usuario no tiene un perfil de cliente asociado."
            );
        }

        // Obtener cliente dentro de la transacción
        Cliente cliente = usuario.getCliente();

        // Convertir entidad a DTO mientras la sesión está abierta
        return new ClientePerfilDTO(
                cliente.getIdCliente(),
                cliente.getNombre(),
                cliente.getTelefono(),
                cliente.getCorreo()
        );
    }

    // =========================================
    // 5. HISTORIAL DE PEDIDOS
    // =========================================

    @Transactional(readOnly = true)
    public List<Pedido> obtenerHistorialPedidos(Integer idCliente) {

        // Verificar que el cliente exista
        obtenerCliente(idCliente);

        return pedidoRepository
                .findByIdClienteOrderByFechaPedidoDesc(idCliente);
    }

    // =========================================
    // 6. ACTUALIZAR CLIENTE
    // =========================================

    @Transactional
    public Cliente actualizarCliente(
            Integer idCliente,
            String nombre,
            String telefono,
            String correo) {

        // Verificar que el cliente exista
        Cliente cliente = obtenerCliente(idCliente);

        // -------------------------------------
        // VALIDAR NOMBRE
        // -------------------------------------

        if (nombre == null || nombre.isBlank()) {

            throw new IllegalArgumentException(
                    "El nombre del cliente es obligatorio."
            );
        }

        if (nombre.trim().length() < 3) {

            throw new IllegalArgumentException(
                    "El nombre debe tener al menos 3 caracteres."
            );
        }

        // -------------------------------------
        // VALIDAR TELÉFONO
        // -------------------------------------

        if (telefono == null ||
                !TELEFONO_PATTERN.matcher(telefono.trim()).matches()) {

            throw new IllegalArgumentException(
                    "El teléfono debe contener 9 dígitos y comenzar con 9."
            );
        }

        String telefonoLimpio = telefono.trim();

        // Evitar teléfonos duplicados
        clienteRepository.findByTelefono(telefonoLimpio)
                .ifPresent(clienteExistente -> {

                    if (!clienteExistente.getIdCliente().equals(idCliente)) {

                        throw new IllegalArgumentException(
                                "El teléfono ya está registrado por otro cliente."
                        );
                    }
                });

        // -------------------------------------
        // VALIDAR CORREO
        // -------------------------------------

        String correoLimpio =
                correo == null ? null : correo.trim();

        if (correoLimpio != null && correoLimpio.isBlank()) {
            correoLimpio = null;
        }

        if (correoLimpio != null &&
                !CORREO_PATTERN.matcher(correoLimpio).matches()) {

            throw new IllegalArgumentException(
                    "El formato del correo electrónico no es válido."
            );
        }

        // -------------------------------------
        // ACTUALIZAR INFORMACIÓN
        // -------------------------------------

        cliente.setNombre(nombre.trim());
        cliente.setTelefono(telefonoLimpio);
        cliente.setCorreo(correoLimpio);

        return clienteRepository.save(cliente);
    }
}
