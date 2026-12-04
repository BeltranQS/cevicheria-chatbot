
package com.cevicheria.chatbot.dto;

public record ClientePerfilDTO(
        Integer idCliente,
        String nombre,
        String telefono,
        String correo
) {
}
