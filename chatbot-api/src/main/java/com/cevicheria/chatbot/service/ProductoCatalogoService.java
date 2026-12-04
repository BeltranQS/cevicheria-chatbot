
package com.cevicheria.chatbot.service;

import com.cevicheria.chatbot.dto.ProductoCatalogoDTO;
import com.cevicheria.chatbot.dto.ProductoImagenCatalogoDTO;
import com.cevicheria.chatbot.entity.Producto;
import com.cevicheria.chatbot.entity.ProductoImagen;
import com.cevicheria.chatbot.repository.ProductoImagenRepository;
import com.cevicheria.chatbot.repository.ProductoRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class ProductoCatalogoService {

    private final ProductoRepository productoRepository;
    private final ProductoImagenRepository productoImagenRepository;

    public ProductoCatalogoService(
            ProductoRepository productoRepository,
            ProductoImagenRepository productoImagenRepository) {

        this.productoRepository = productoRepository;
        this.productoImagenRepository = productoImagenRepository;
    }

    // ==========================================
    // 1. LISTAR PRODUCTOS DISPONIBLES
    // ==========================================
    public List<ProductoCatalogoDTO> listarProductos() {

        return productoRepository.findByDisponibleTrue()
                .stream()
                .map(this::convertirDTO)
                .toList();
    }

    // ==========================================
    // 2. LISTAR PRODUCTOS POR CATEGORÍA
    // ==========================================
    public List<ProductoCatalogoDTO> listarPorCategoria(
            Integer idCategoria) {

        return productoRepository
                .findByCategoria_IdCategoria(idCategoria)
                .stream()
                .filter(p -> Boolean.TRUE.equals(p.getDisponible()))
                .map(this::convertirDTO)
                .toList();
    }

    // ==========================================
    // 3. CONVERTIR PRODUCTO A DTO
    // ==========================================
    private ProductoCatalogoDTO convertirDTO(Producto producto) {

        // Obtener fotografías ordenadas
        List<ProductoImagen> imagenes =
                productoImagenRepository
                        .findByProducto_IdProductoOrderByOrdenAsc(
                                producto.getIdProducto()
                        );

        // Convertir galería de imágenes
        List<ProductoImagenCatalogoDTO> galeria =
                imagenes.stream()
                        .map(imagen -> new ProductoImagenCatalogoDTO(
                                imagen.getRutaImagen(),
                                imagen.getImagenPrincipal(),
                                imagen.getOrden()
                        ))
                        .toList();

        // Obtener imagen principal
        String rutaImagen = imagenes.stream()
                .filter(imagen ->
                        Boolean.TRUE.equals(
                                imagen.getImagenPrincipal()
                        )
                )
                .map(ProductoImagen::getRutaImagen)
                .findFirst()
                .orElseGet(() ->
                        imagenes.stream()
                                .findFirst()
                                .map(ProductoImagen::getRutaImagen)
                                .orElse(null)
                );

        // Crear DTO
        ProductoCatalogoDTO dto = new ProductoCatalogoDTO(
                producto.getIdProducto(),
                producto.getCategoria().getIdCategoria(),
                producto.getCategoria().getNombre(),
                producto.getNombre(),
                producto.getDescripcion(),
                producto.getPrecio(),
                producto.getDisponible(),
                rutaImagen
        );

        dto.setImagenes(galeria);

        return dto;
    }

    // ==========================================
    // 4. OBTENER CATÁLOGO PARA EL CHATBOT
    // ==========================================
    public String obtenerCatalogoParaChatbot() {

        // Consultar productos disponibles en PostgreSQL
        List<Producto> productos =
                productoRepository.findByDisponibleTrue();

        if (productos.isEmpty()) {
            return "Actualmente no hay productos disponibles "
                    + "en el catálogo de Saulito el Dulce.";
        }

        StringBuilder catalogo = new StringBuilder();

        catalogo.append("CATÁLOGO DE SAULITO EL DULCE\n\n");

        for (Producto producto : productos) {

            // Obtener categoría
            String categoria = producto.getCategoria() != null
                    ? producto.getCategoria().getNombre()
                    : "Sin categoría";

            // Obtener descripción
            String descripcion =
                    producto.getDescripcion() != null
                            && !producto.getDescripcion().isBlank()
                            ? producto.getDescripcion()
                            : "Sin descripción";

            // Agregar información del producto
            catalogo.append("Producto: ")
                    .append(producto.getNombre())
                    .append("\n");

            catalogo.append("Categoría: ")
                    .append(categoria)
                    .append("\n");

            catalogo.append("Precio: S/ ")
                    .append(producto.getPrecio())
                    .append("\n");

            catalogo.append("Descripción: ")
                    .append(descripcion)
                    .append("\n");

            catalogo.append("Disponibilidad: Disponible\n\n");
        }

        return catalogo.toString();
    }
}
