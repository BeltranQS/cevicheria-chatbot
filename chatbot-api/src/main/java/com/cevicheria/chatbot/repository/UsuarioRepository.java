
package com.cevicheria.chatbot.repository;

import com.cevicheria.chatbot.entity.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UsuarioRepository extends JpaRepository<Usuario, Integer> {

    Optional<Usuario> findByCorreoIgnoreCase(String correo);

    boolean existsByCorreoIgnoreCase(String correo);
    long countByRol_NombreIgnoreCaseAndEstadoTrue(String nombreRol);

}
