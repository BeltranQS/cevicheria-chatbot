
package com.cevicheria.chatbot.dto;

import jakarta.validation.constraints.NotNull;

public class CambiarEstadoUsuarioDTO {

    @NotNull(message = "El estado es obligatorio")
    private Boolean estado;

    public CambiarEstadoUsuarioDTO() {
    }

    public Boolean getEstado() {
        return estado;
    }

    public void setEstado(Boolean estado) {
        this.estado = estado;
    }
}
