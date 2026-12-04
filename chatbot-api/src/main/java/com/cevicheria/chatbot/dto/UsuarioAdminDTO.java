
package com.cevicheria.chatbot.dto;

import java.time.LocalDateTime;

public class UsuarioAdminDTO {

    private Integer idUsuario;
    private String nombre;
    private String correo;
    private String rol;
    private Boolean estado;
    private LocalDateTime fechaRegistro;

    public UsuarioAdminDTO() {
    }

    public UsuarioAdminDTO(
            Integer idUsuario,
            String nombre,
            String correo,
            String rol,
            Boolean estado,
            LocalDateTime fechaRegistro
    ) {
        this.idUsuario = idUsuario;
        this.nombre = nombre;
        this.correo = correo;
        this.rol = rol;
        this.estado = estado;
        this.fechaRegistro = fechaRegistro;
    }

    public Integer getIdUsuario() {
        return idUsuario;
    }

    public String getNombre() {
        return nombre;
    }

    public String getCorreo() {
        return correo;
    }

    public String getRol() {
        return rol;
    }

    public Boolean getEstado() {
        return estado;
    }

    public LocalDateTime getFechaRegistro() {
        return fechaRegistro;
    }
}
