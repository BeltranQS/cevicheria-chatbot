
package com.cevicheria.chatbot.service;

import com.cevicheria.chatbot.entity.Producto;
import com.cevicheria.chatbot.entity.ProductoImagen;
import com.cevicheria.chatbot.repository.ProductoImagenRepository;
import com.cevicheria.chatbot.repository.ProductoRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
public class ProductoImagenService {

    private final ProductoImagenRepository imagenRepository;
    private final ProductoRepository productoRepository;

    @Value("${app.upload.dir:uploads}")
    private String uploadDir;

    public ProductoImagenService(
            ProductoImagenRepository imagenRepository,
            ProductoRepository productoRepository) {

        this.imagenRepository = imagenRepository;
        this.productoRepository = productoRepository;
    }

    // ==========================================
    // LISTAR IMAGENES DE UN PRODUCTO
    // ==========================================

    public List<ProductoImagen> listarPorProducto(Integer idProducto) {

        return imagenRepository
                .findByProducto_IdProductoOrderByOrdenAsc(idProducto);
    }

    // ==========================================
    // BUSCAR IMAGEN PRINCIPAL
    // ==========================================

    public ProductoImagen buscarPrincipal(Integer idProducto) {

        return imagenRepository
                .findByProducto_IdProductoAndImagenPrincipalTrue(idProducto)
                .stream()
                .findFirst()
                .orElse(null);
    }

    // ==========================================
    // GUARDAR INFORMACION DE LA IMAGEN
    // ==========================================

    @Transactional
    public ProductoImagen guardar(
            Integer idProducto,
            String nombreArchivo,
            String rutaImagen,
            Boolean imagenPrincipal,
            Integer orden) {

        Producto producto = productoRepository.findById(idProducto)
                .orElseThrow(() ->
                        new RuntimeException("Producto no encontrado"));

        // Si la nueva imagen será principal,
        // desmarcar las imágenes anteriores.
        if (Boolean.TRUE.equals(imagenPrincipal)) {

            List<ProductoImagen> imagenes =
                    imagenRepository.findByProducto_IdProducto(idProducto);

            imagenes.forEach(imagen ->
                    imagen.setImagenPrincipal(false));

            imagenRepository.saveAllAndFlush(imagenes);
        }

        ProductoImagen imagen = new ProductoImagen();

        imagen.setProducto(producto);
        imagen.setNombreArchivo(nombreArchivo);
        imagen.setRutaImagen(rutaImagen);
        imagen.setImagenPrincipal(
                Boolean.TRUE.equals(imagenPrincipal));
        imagen.setOrden(orden != null ? orden : 0);

        return imagenRepository.saveAndFlush(imagen);
    }

    // ==========================================
    // GUARDAR ARCHIVO FISICO Y REGISTRARLO
    // ==========================================

    public ProductoImagen guardarArchivo(
            Integer idProducto,
            MultipartFile archivo,
            Boolean imagenPrincipal,
            Integer orden) {

        if (archivo == null || archivo.isEmpty()) {
            throw new RuntimeException(
                    "Debe seleccionar una imagen");
        }

        // Validar tamaño máximo: 5 MB
        if (archivo.getSize() > 5 * 1024 * 1024) {
            throw new RuntimeException(
                    "La imagen no debe superar los 5 MB");
        }

        // Validar formato
        String tipo = archivo.getContentType();
        String extension;

        if ("image/jpeg".equals(tipo)) {
            extension = ".jpg";
        } else if ("image/png".equals(tipo)) {
            extension = ".png";
        } else if ("image/webp".equals(tipo)) {
            extension = ".webp";
        } else {
            throw new RuntimeException(
                    "Formato no permitido. Use JPG, PNG o WEBP");
        }

        // Generar nombre único
        String nombreArchivo = UUID.randomUUID() + extension;

        // Directorio de almacenamiento
        Path directorio = Paths.get(uploadDir, "productos")
                .toAbsolutePath()
                .normalize();

        Path destino = directorio.resolve(nombreArchivo).normalize();

        // Validar ruta
        if (!destino.startsWith(directorio)) {
            throw new RuntimeException(
                    "Ruta de archivo no válida");
        }

        try {

            Files.createDirectories(directorio);

            Files.copy(
                    archivo.getInputStream(),
                    destino,
                    StandardCopyOption.REPLACE_EXISTING
            );

            String rutaImagen =
                    "/uploads/productos/" + nombreArchivo;

            try {

                return guardar(
                        idProducto,
                        nombreArchivo,
                        rutaImagen,
                        imagenPrincipal,
                        orden
                );

            } catch (RuntimeException e) {

                Files.deleteIfExists(destino);
                throw e;
            }

        } catch (IOException e) {

            throw new RuntimeException(
                    "No se pudo guardar la imagen", e);
        }
    }

    // ==========================================
    // CAMBIAR IMAGEN PRINCIPAL
    // ==========================================

    @Transactional
    public ProductoImagen establecerPrincipal(Long idImagen) {

        ProductoImagen imagenSeleccionada =
                imagenRepository.findById(idImagen)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Imagen no encontrada"));

        Integer idProducto =
                imagenSeleccionada.getProducto().getIdProducto();

        List<ProductoImagen> imagenes =
                imagenRepository.findByProducto_IdProducto(idProducto);

        imagenes.forEach(imagen ->
                imagen.setImagenPrincipal(false));

        imagenRepository.saveAllAndFlush(imagenes);

        imagenSeleccionada.setImagenPrincipal(true);

        return imagenRepository.saveAndFlush(imagenSeleccionada);
    }

    // ==========================================
    // ACTUALIZAR ORDEN DE LAS FOTOGRAFIAS
    // ==========================================

    @Transactional
    public List<ProductoImagen> actualizarOrden(
            Integer idProducto,
            List<Long> idsImagenes) {

        if (idsImagenes == null || idsImagenes.isEmpty()) {
            throw new RuntimeException(
                    "Debe enviar el orden de las fotografías");
        }

        // Obtener todas las imágenes del producto
        List<ProductoImagen> imagenes =
                imagenRepository.findByProducto_IdProducto(idProducto);

        if (imagenes.size() != idsImagenes.size()) {
            throw new RuntimeException(
                    "La lista de fotografías no coincide con el producto");
        }

        // Validar que no existan IDs duplicados
        Set<Long> idsUnicos = new HashSet<>(idsImagenes);

        if (idsUnicos.size() != idsImagenes.size()) {
            throw new RuntimeException(
                    "La lista contiene fotografías duplicadas");
        }

        // Validar que todos los IDs pertenezcan al producto
        Set<Long> idsDelProducto = new HashSet<>();

        for (ProductoImagen imagen : imagenes) {
            idsDelProducto.add(imagen.getIdImagen());
        }

        if (!idsDelProducto.equals(idsUnicos)) {
            throw new RuntimeException(
                    "Una o más fotografías no pertenecen al producto");
        }

        // Actualizar orden: 1, 2, 3, 4...
        for (int i = 0; i < idsImagenes.size(); i++) {

            Long idImagen = idsImagenes.get(i);

            ProductoImagen imagen = imagenes.stream()
                    .filter(item ->
                            item.getIdImagen().equals(idImagen))
                    .findFirst()
                    .orElseThrow(() ->
                            new RuntimeException(
                                    "Fotografía no encontrada"));

            imagen.setOrden(i + 1);
        }

        // Guardar todos los cambios
        imagenRepository.saveAllAndFlush(imagenes);

        // Devolver galería ordenada
        return imagenRepository
                .findByProducto_IdProductoOrderByOrdenAsc(idProducto);
    }

    // ==========================================
    // ELIMINAR IMAGEN
    // ==========================================

    @Transactional
    public void eliminar(Long idImagen) {

        ProductoImagen imagen = imagenRepository.findById(idImagen)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Imagen no encontrada"));

        Path directorio = Paths.get(uploadDir, "productos")
                .toAbsolutePath()
                .normalize();

        Path archivo = directorio
                .resolve(imagen.getNombreArchivo())
                .normalize();

        if (archivo.startsWith(directorio)) {

            try {

                Files.deleteIfExists(archivo);

            } catch (IOException e) {

                throw new RuntimeException(
                        "No se pudo eliminar el archivo", e);
            }
        }

        imagenRepository.delete(imagen);
    }
}
