
package com.cevicheria.chatbot.repository;

import com.cevicheria.chatbot.entity.Pedido;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PedidoRepository extends JpaRepository<Pedido, Long> {

    // Listar todos los pedidos ordenados por fecha descendente
    List<Pedido> findAllByOrderByFechaPedidoDesc();

    // Buscar pedidos de un cliente específico
    List<Pedido> findByIdClienteOrderByFechaPedidoDesc(Integer idCliente);

}
