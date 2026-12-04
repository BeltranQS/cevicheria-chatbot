
package com.cevicheria.chatbot.repository;

import com.cevicheria.chatbot.entity.ProductoImagen;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductoImagenRepository
        extends JpaRepository<ProductoImagen, Long> {

    // Buscar todas las imágenes de un producto
    List<ProductoImagen> findByProducto_IdProducto(
            Integer idProducto
    );

    // Buscar imágenes ordenadas por posición
    List<ProductoImagen> findByProducto_IdProductoOrderByOrdenAsc(
            Integer idProducto
    );

    // Buscar la imagen principal
    List<ProductoImagen> findByProducto_IdProductoAndImagenPrincipalTrue(
            Integer idProducto
    );
}
