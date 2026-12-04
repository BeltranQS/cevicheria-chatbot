
package com.cevicheria.chatbot.service;

import com.cevicheria.chatbot.dto.CambiarEstadoUsuarioDTO;
import com.cevicheria.chatbot.dto.CrearUsuarioDTO;
import com.cevicheria.chatbot.dto.UsuarioAdminDTO;
import com.cevicheria.chatbot.entity.Rol;
import com.cevicheria.chatbot.entity.Usuario;
import com.cevicheria.chatbot.repository.RolRepository;
import com.cevicheria.chatbot.repository.UsuarioRepository;

import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;

@Service
public class UsuarioAdminService {

    private final UsuarioRepository usuarioRepository;
    private final RolRepository rolRepository;
    private final PasswordEncoder passwordEncoder;

    public UsuarioAdminService(
            UsuarioRepository usuarioRepository,
            RolRepository rolRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.usuarioRepository = usuarioRepository;
        this.rolRepository = rolRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // ==========================================
    // LISTAR USUARIOS
    // ==========================================

    @Transactional(readOnly = true)
    public List<UsuarioAdminDTO> listarUsuarios() {

        return usuarioRepository.findAll(
                        Sort.by(Sort.Direction.DESC, "fechaRegistro")
                ).stream()
                .map(this::convertirDTO)
                .toList();
    }

    // ==========================================
    // CREAR PERSONAL O ADMINISTRADOR
    // ==========================================

    @Transactional
    public UsuarioAdminDTO crearUsuario(CrearUsuarioDTO dto) {

        String nombre = dto.getNombre().trim();
        String correo = dto.getCorreo().trim().toLowerCase(Locale.ROOT);
        String nombreRol = dto.getRol().trim().toUpperCase(Locale.ROOT);

        if (!nombreRol.equals("PERSONAL")
                && !nombreRol.equals("ADMINISTRADOR")) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Solo se permite crear PERSONAL o ADMINISTRADOR"
            );
        }

        if (usuarioRepository.existsByCorreoIgnoreCase(correo)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "El correo ya está registrado"
            );
        }

        Rol rol = rolRepository.findByNombreIgnoreCase(nombreRol)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.INTERNAL_SERVER_ERROR,
                        "No existe el rol " + nombreRol
                ));

        if (!Boolean.TRUE.equals(rol.getEstado())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "El rol seleccionado está deshabilitado"
            );
        }

        Usuario usuario = new Usuario();

        usuario.setNombre(nombre);
        usuario.setCorreo(correo);

        // Encriptar contraseña con BCrypt.
        usuario.setPasswordHash(
                passwordEncoder.encode(dto.getPassword())
        );

        usuario.setRol(rol);
        usuario.setCliente(null);
        usuario.setEstado(true);
        usuario.setFechaRegistro(LocalDateTime.now());

        usuario = usuarioRepository.save(usuario);

        return convertirDTO(usuario);
    }

    // ==========================================
    // CAMBIAR ESTADO DEL USUARIO
    // ==========================================

    @Transactional
    public UsuarioAdminDTO cambiarEstado(
            Integer idUsuario,
            CambiarEstadoUsuarioDTO dto,
            String correoAdministrador
    ) {

        Usuario usuario = usuarioRepository.findById(idUsuario)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "No se encontró el usuario"
                ));

        if (dto.getEstado() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Debe indicar el estado del usuario"
            );
        }

        boolean nuevoEstado = dto.getEstado();

        // No permitir desactivar la propia cuenta.
        if (usuario.getCorreo().equalsIgnoreCase(correoAdministrador)
                && !nuevoEstado) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "No puedes desactivar tu propia cuenta"
            );
        }

        // ==========================================
        // PROTEGER AL ÚLTIMO ADMINISTRADOR ACTIVO
        // ==========================================

        boolean esAdministrador =
                usuario.getRol().getNombre()
                        .equalsIgnoreCase("ADMINISTRADOR");

        boolean actualmenteActivo =
                Boolean.TRUE.equals(usuario.getEstado());

        if (esAdministrador && actualmenteActivo && !nuevoEstado) {

            long administradoresActivos =
                    usuarioRepository
                            .countByRol_NombreIgnoreCaseAndEstadoTrue(
                                    "ADMINISTRADOR"
                            );

            if (administradoresActivos <= 1) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "No se puede desactivar al último administrador activo"
                );
            }
        }

        // Guardar el nuevo estado.
        usuario.setEstado(nuevoEstado);

        usuario = usuarioRepository.save(usuario);

        return convertirDTO(usuario);
    }

    // ==========================================
    // CONVERTIR ENTIDAD A DTO
    // ==========================================

    private UsuarioAdminDTO convertirDTO(Usuario usuario) {

        return new UsuarioAdminDTO(
                usuario.getIdUsuario(),
                usuario.getNombre(),
                usuario.getCorreo(),
                usuario.getRol().getNombre(),
                usuario.getEstado(),
                usuario.getFechaRegistro()
        );
    }
}
