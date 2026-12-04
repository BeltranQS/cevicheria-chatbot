
package com.cevicheria.chatbot.dto;

public class ProductoImagenCatalogoDTO {

    private String rutaImagen;
    private Boolean imagenPrincipal;
    private Integer orden;

    public ProductoImagenCatalogoDTO() {
    }

    public ProductoImagenCatalogoDTO(
            String rutaImagen,
            Boolean imagenPrincipal,
            Integer orden) {

        this.rutaImagen = rutaImagen;
        this.imagenPrincipal = imagenPrincipal;
        this.orden = orden;
    }

    public String getRutaImagen() {
        return rutaImagen;
    }

    public void setRutaImagen(String rutaImagen) {
        this.rutaImagen = rutaImagen;
    }

    public Boolean getImagenPrincipal() {
        return imagenPrincipal;
    }

    public void setImagenPrincipal(Boolean imagenPrincipal) {
        this.imagenPrincipal = imagenPrincipal;
    }

    public Integer getOrden() {
        return orden;
    }

    public void setOrden(Integer orden) {
        this.orden = orden;
    }
}
