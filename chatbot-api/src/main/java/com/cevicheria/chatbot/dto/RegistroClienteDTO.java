
package com.cevicheria.chatbot.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class RegistroClienteDTO {

    @NotBlank(message = "El nombre es obligatorio")
    @Size(
            min = 3,
            max = 120,
            message = "El nombre debe tener entre 3 y 120 caracteres"
    )
    private String nombre;

    @NotBlank(message = "El teléfono es obligatorio")
    @Pattern(
            regexp = "^9[0-9]{8}$",
            message = "El teléfono debe tener 9 dígitos y comenzar con 9"
    )
    private String telefono;

    @NotBlank(message = "El correo electrónico es obligatorio")
    @Email(message = "Ingrese un correo electrónico válido")
    @Size(
            max = 150,
            message = "El correo no debe superar los 150 caracteres"
    )
    private String correo;

    @NotBlank(message = "La contraseña es obligatoria")
    @Size(
            min = 8,
            max = 72,
            message = "La contraseña debe tener entre 8 y 72 caracteres"
    )
    private String password;

    // CONSTRUCTORES

    public RegistroClienteDTO() {
    }

    public RegistroClienteDTO(
            String nombre,
            String telefono,
            String correo,
            String password) {

        this.nombre = nombre;
        this.telefono = telefono;
        this.correo = correo;
        this.password = password;
    }

    // GETTERS Y SETTERS

    public String getNombre() {
        return nombre;
    }

    public void setNombre(String nombre) {
        this.nombre = nombre;
    }

    public String getTelefono() {
        return telefono;
    }

    public void setTelefono(String telefono) {
        this.telefono = telefono;
    }

    public String getCorreo() {
        return correo;
    }

    public void setCorreo(String correo) {
        this.correo = correo;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }
}
