
package com.cevicheria.chatbot.dto;

import java.math.BigDecimal;
import java.util.List;

public class ProductoCatalogoDTO {

    private Integer idProducto;
    private Integer idCategoria;
    private String categoria;
    private String nombre;
    private String descripcion;
    private BigDecimal precio;
    private Boolean disponible;
    private String rutaImagen;

    // Galería completa del producto
    private List<ProductoImagenCatalogoDTO> imagenes;

    public ProductoCatalogoDTO() {
    }

    public ProductoCatalogoDTO(
            Integer idProducto,
            Integer idCategoria,
            String categoria,
            String nombre,
            String descripcion,
            BigDecimal precio,
            Boolean disponible,
            String rutaImagen) {

        this.idProducto = idProducto;
        this.idCategoria = idCategoria;
        this.categoria = categoria;
        this.nombre = nombre;
        this.descripcion = descripcion;
        this.precio = precio;
        this.disponible = disponible;
        this.rutaImagen = rutaImagen;
    }

    public Integer getIdProducto() {
        return idProducto;
    }

    public void setIdProducto(Integer idProducto) {
        this.idProducto = idProducto;
    }

    public Integer getIdCategoria() {
        return idCategoria;
    }

    public void setIdCategoria(Integer idCategoria) {
        this.idCategoria = idCategoria;
    }

    public String getCategoria() {
        return categoria;
    }

    public void setCategoria(String categoria) {
        this.categoria = categoria;
    }

    public String getNombre() {
        return nombre;
    }

    public void setNombre(String nombre) {
        this.nombre = nombre;
    }

    public String getDescripcion() {
        return descripcion;
    }

    public void setDescripcion(String descripcion) {
        this.descripcion = descripcion;
    }

    public BigDecimal getPrecio() {
        return precio;
    }

    public void setPrecio(BigDecimal precio) {
        this.precio = precio;
    }

    public Boolean getDisponible() {
        return disponible;
    }

    public void setDisponible(Boolean disponible) {
        this.disponible = disponible;
    }

    public String getRutaImagen() {
        return rutaImagen;
    }

    public void setRutaImagen(String rutaImagen) {
        this.rutaImagen = rutaImagen;
    }

    public List<ProductoImagenCatalogoDTO> getImagenes() {
        return imagenes;
    }

    public void setImagenes(
            List<ProductoImagenCatalogoDTO> imagenes) {
        this.imagenes = imagenes;
    }
}
