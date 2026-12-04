
package com.cevicheria.chatbot.service;

import com.cevicheria.chatbot.dto.LoginRequestDTO;
import com.cevicheria.chatbot.dto.LoginResponseDTO;
import com.cevicheria.chatbot.dto.RegistroClienteDTO;
import com.cevicheria.chatbot.entity.Cliente;
import com.cevicheria.chatbot.entity.Rol;
import com.cevicheria.chatbot.entity.Usuario;
import com.cevicheria.chatbot.repository.ClienteRepository;
import com.cevicheria.chatbot.repository.RolRepository;
import com.cevicheria.chatbot.repository.UsuarioRepository;
import com.cevicheria.chatbot.security.JwtUtil;

import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.Locale;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UsuarioRepository usuarioRepository;
    private final ClienteRepository clienteRepository;
    private final RolRepository rolRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthService(
            AuthenticationManager authenticationManager,
            UsuarioRepository usuarioRepository,
            ClienteRepository clienteRepository,
            RolRepository rolRepository,
            PasswordEncoder passwordEncoder,
            JwtUtil jwtUtil) {

        this.authenticationManager = authenticationManager;
        this.usuarioRepository = usuarioRepository;
        this.clienteRepository = clienteRepository;
        this.rolRepository = rolRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    // REGISTRO DE CLIENTES
    @Transactional
    public LoginResponseDTO registrarCliente(RegistroClienteDTO dto) {

        String correo = dto.getCorreo().trim().toLowerCase(Locale.ROOT);
        String telefono = dto.getTelefono().trim();
        String nombre = dto.getNombre().trim();

        // Verificar que el correo no esté registrado
        // ni en usuarios ni en clientes.
        if (usuarioRepository.existsByCorreoIgnoreCase(correo)
                || clienteRepository.existsByCorreoIgnoreCase(correo)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "El correo ya está registrado"
            );
        }

        // Verificar que el teléfono no esté registrado.
        if (clienteRepository.existsByTelefono(telefono)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "El teléfono ya está registrado"
            );
        }

        // Buscar el rol CLIENTE.
        Rol rolCliente = rolRepository.findByNombreIgnoreCase("CLIENTE")
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.INTERNAL_SERVER_ERROR,
                        "No existe el rol CLIENTE"
                ));

        // Verificar que el rol esté activo.
        if (!Boolean.TRUE.equals(rolCliente.getEstado())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "El registro de clientes no está habilitado"
            );
        }

        // Crear registro personal del cliente.
        Cliente cliente = new Cliente();
        cliente.setNombre(nombre);
        cliente.setTelefono(telefono);
        cliente.setCorreo(correo);

        cliente = clienteRepository.save(cliente);

        // Crear cuenta de acceso.
        Usuario usuario = new Usuario();
        usuario.setNombre(nombre);
        usuario.setCorreo(correo);

        // Encriptar contraseña mediante BCrypt.
        usuario.setPasswordHash(
                passwordEncoder.encode(dto.getPassword())
        );

        // Asignar exclusivamente el rol CLIENTE.
        usuario.setRol(rolCliente);
        usuario.setCliente(cliente);
        usuario.setEstado(true);
        usuario.setFechaRegistro(LocalDateTime.now());

        usuario = usuarioRepository.save(usuario);

        // Devolver los datos de acceso y el JWT.
        return construirRespuesta(usuario);
    }

    // INICIO DE SESIÓN PARA ADMINISTRADOR, PERSONAL Y CLIENTE
    @Transactional(readOnly = true)
    public LoginResponseDTO iniciarSesion(LoginRequestDTO dto) {

        String correo = dto.getCorreo().trim().toLowerCase(Locale.ROOT);

        // Validar credenciales mediante Spring Security.
        Authentication autenticacion =
                authenticationManager.authenticate(
                        new UsernamePasswordAuthenticationToken(
                                correo,
                                dto.getPassword()
                        )
                );

        // Recuperar el usuario autenticado.
        Usuario usuario = usuarioRepository
                .findByCorreoIgnoreCase(autenticacion.getName())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Credenciales incorrectas"
                ));

        // Devolver los datos de sesión.
        return construirRespuesta(usuario);
    }

    // CONSTRUIR RESPUESTA CON TOKEN JWT
    private LoginResponseDTO construirRespuesta(Usuario usuario) {

        String token = jwtUtil.generarToken(usuario.getCorreo());

        LoginResponseDTO respuesta = new LoginResponseDTO();

        respuesta.setToken(token);
        respuesta.setTipoToken("Bearer");
        respuesta.setIdUsuario(usuario.getIdUsuario());
        respuesta.setNombre(usuario.getNombre());
        respuesta.setCorreo(usuario.getCorreo());
        respuesta.setRol(usuario.getRol().getNombre());

        // Si el usuario tiene un cliente asociado,
        // devolver también su identificador.
        if (usuario.getCliente() != null) {
            respuesta.setIdCliente(
                    usuario.getCliente().getIdCliente()
            );
        }

        return respuesta;
    }
}
