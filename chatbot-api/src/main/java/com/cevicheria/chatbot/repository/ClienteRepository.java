
package com.cevicheria.chatbot.repository;

import com.cevicheria.chatbot.entity.Cliente;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ClienteRepository extends JpaRepository<Cliente, Integer> {

    // Buscar cliente por teléfono
    Optional<Cliente> findByTelefono(String telefono);

    // Verificar si el teléfono ya existe
    boolean existsByTelefono(String telefono);

    // Verificar si el correo ya existe
    boolean existsByCorreoIgnoreCase(String correo);

    // Listar clientes ordenados por fecha de registro
    List<Cliente> findAllByOrderByFechaRegistroDesc();

    // Buscar por nombre, teléfono o correo
    @Query("""
        SELECT c FROM Cliente c
        WHERE LOWER(c.nombre) LIKE LOWER(CONCAT('%', :buscar, '%'))
           OR c.telefono LIKE CONCAT('%', :buscar, '%')
           OR LOWER(COALESCE(c.correo, '')) LIKE LOWER(CONCAT('%', :buscar, '%'))
        ORDER BY c.fechaRegistro DESC
    """)
    List<Cliente> buscarClientes(@Param("buscar") String buscar);
}
