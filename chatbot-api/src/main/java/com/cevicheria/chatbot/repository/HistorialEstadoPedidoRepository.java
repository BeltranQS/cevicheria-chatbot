
package com.cevicheria.chatbot.repository;

import com.cevicheria.chatbot.entity.HistorialEstadoPedido;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface HistorialEstadoPedidoRepository
        extends JpaRepository<HistorialEstadoPedido, Long> {

    List<HistorialEstadoPedido>
    findByIdPedidoOrderByFechaCambioDesc(Long idPedido);
}
