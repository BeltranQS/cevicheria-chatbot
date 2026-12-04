
package com.cevicheria.chatbot.security;

import com.cevicheria.chatbot.entity.Usuario;
import com.cevicheria.chatbot.repository.UsuarioRepository;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final UsuarioRepository usuarioRepository;

    public CustomUserDetailsService(UsuarioRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String correo)
            throws UsernameNotFoundException {

        Usuario usuario = usuarioRepository.findByCorreoIgnoreCase(correo)
                .orElseThrow(() ->
                        new UsernameNotFoundException("Usuario no encontrado")
                );

        if (usuario.getRol() == null) {
            throw new UsernameNotFoundException(
                    "El usuario no tiene un rol asignado"
            );
        }

        boolean usuarioActivo = Boolean.TRUE.equals(usuario.getEstado());
        boolean rolActivo = Boolean.TRUE.equals(usuario.getRol().getEstado());

        return User.builder()
                .username(usuario.getCorreo())
                .password(usuario.getPasswordHash())
                .authorities("ROLE_" + usuario.getRol().getNombre())
                .disabled(!usuarioActivo || !rolActivo)
                .build();
    }
}
