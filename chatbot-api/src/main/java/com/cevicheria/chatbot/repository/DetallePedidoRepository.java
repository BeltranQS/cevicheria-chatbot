
package com.cevicheria.chatbot.repository;

import com.cevicheria.chatbot.entity.DetallePedido;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DetallePedidoRepository
        extends JpaRepository<DetallePedido, Long> {

    // Buscar todos los detalles asociados a un pedido
    List<DetallePedido> findByIdPedido(Long idPedido);

}
