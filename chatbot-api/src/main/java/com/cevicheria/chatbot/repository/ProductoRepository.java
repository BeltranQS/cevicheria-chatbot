
package com.cevicheria.chatbot.repository;

import com.cevicheria.chatbot.entity.Producto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductoRepository extends JpaRepository<Producto, Integer> {

    List<Producto> findByDisponibleTrue();

    List<Producto> findByCategoria_IdCategoria(Integer idCategoria);

    List<Producto> findByNombreContainingIgnoreCase(String nombre);

}
