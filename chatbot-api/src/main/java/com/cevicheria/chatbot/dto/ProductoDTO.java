package com.cevicheria.chatbot.dto;

import java.math.BigDecimal;

public record ProductoDTO(
        Integer idProducto,
        String nombre,
        String descripcion,
        BigDecimal precio,
        Boolean disponible,
        CategoriaDTO categoria
) {
}