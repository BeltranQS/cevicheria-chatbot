
package com.cevicheria.chatbot.service;

import com.cevicheria.chatbot.dto.CategoriaDTO;
import com.cevicheria.chatbot.dto.ProductoDTO;
import com.cevicheria.chatbot.entity.Categoria;
import com.cevicheria.chatbot.entity.Producto;
import com.cevicheria.chatbot.repository.CategoriaRepository;
import com.cevicheria.chatbot.repository.ProductoRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional
public class ProductoService {

    private final ProductoRepository productoRepository;
    private final CategoriaRepository categoriaRepository;

    public ProductoService(
            ProductoRepository productoRepository,
            CategoriaRepository categoriaRepository) {

        this.productoRepository = productoRepository;
        this.categoriaRepository = categoriaRepository;
    }

    // LISTAR TODOS LOS PRODUCTOS
    @Transactional(readOnly = true)
    public List<ProductoDTO> listar() {
        return productoRepository.findAll()
                .stream()
                .map(this::convertirDTO)
                .toList();
    }

    // BUSCAR PRODUCTO POR ID
    @Transactional(readOnly = true)
    public ProductoDTO buscarPorId(Integer id) {

        Producto producto = productoRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Producto no encontrado: " + id));

        return convertirDTO(producto);
    }

    // BUSCAR PRODUCTOS POR CATEGORÍA
    @Transactional(readOnly = true)
    public List<ProductoDTO> buscarPorCategoria(Integer idCategoria) {

        if (!categoriaRepository.existsById(idCategoria)) {
            throw new IllegalArgumentException(
                    "La categoría indicada no existe.");
        }

        return productoRepository
                .findByCategoria_IdCategoria(idCategoria)
                .stream()
                .map(this::convertirDTO)
                .toList();
    }

    // BUSCAR PRODUCTOS POR NOMBRE
    @Transactional(readOnly = true)
    public List<ProductoDTO> buscarPorNombre(String nombre) {

        if (nombre == null || nombre.isBlank()) {
            return listar();
        }

        return productoRepository
                .findByNombreContainingIgnoreCase(nombre.trim())
                .stream()
                .map(this::convertirDTO)
                .toList();
    }

    // REGISTRAR PRODUCTO
    public ProductoDTO guardar(Producto datos) {

        validarDatos(datos);

        Categoria categoria = obtenerCategoria(
                datos.getCategoria().getIdCategoria());

        Producto producto = new Producto();

        producto.setCategoria(categoria);
        producto.setNombre(datos.getNombre().trim());
        producto.setDescripcion(datos.getDescripcion());
        producto.setPrecio(datos.getPrecio());
        producto.setDisponible(
                datos.getDisponible() != null
                        ? datos.getDisponible()
                        : true
        );
        producto.setFechaActualizacion(LocalDateTime.now());

        Producto guardado = productoRepository.save(producto);

        return convertirDTO(guardado);
    }

    // ACTUALIZAR PRODUCTO
    public ProductoDTO actualizar(Integer id, Producto datos) {

        Producto producto = productoRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Producto no encontrado: " + id));

        validarDatos(datos);

        Categoria categoria = obtenerCategoria(
                datos.getCategoria().getIdCategoria());

        producto.setCategoria(categoria);
        producto.setNombre(datos.getNombre().trim());
        producto.setDescripcion(datos.getDescripcion());
        producto.setPrecio(datos.getPrecio());

        if (datos.getDisponible() != null) {
            producto.setDisponible(datos.getDisponible());
        }

        producto.setFechaActualizacion(LocalDateTime.now());

        Producto actualizado = productoRepository.save(producto);

        return convertirDTO(actualizado);
    }

    // ACTIVAR O DESACTIVAR PRODUCTO
    public ProductoDTO cambiarDisponibilidad(
            Integer id,
            Boolean disponible) {

        if (disponible == null) {
            throw new IllegalArgumentException(
                    "Debe indicar la disponibilidad del producto.");
        }

        Producto producto = productoRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Producto no encontrado: " + id));

        producto.setDisponible(disponible);
        producto.setFechaActualizacion(LocalDateTime.now());

        return convertirDTO(productoRepository.save(producto));
    }

    // ELIMINACIÓN LÓGICA: DESACTIVAR PRODUCTO
    public void eliminar(Integer id) {

        Producto producto = productoRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Producto no encontrado: " + id));

        producto.setDisponible(false);
        producto.setFechaActualizacion(LocalDateTime.now());

        productoRepository.save(producto);
    }

    // VALIDAR DATOS DEL PRODUCTO
    private void validarDatos(Producto producto) {

        if (producto == null) {
            throw new IllegalArgumentException(
                    "Los datos del producto son obligatorios.");
        }

        if (producto.getNombre() == null ||
                producto.getNombre().isBlank()) {

            throw new IllegalArgumentException(
                    "El nombre del producto es obligatorio.");
        }

        if (producto.getNombre().trim().length() > 150) {
            throw new IllegalArgumentException(
                    "El nombre del producto no debe superar 150 caracteres.");
        }

        if (producto.getPrecio() == null ||
                producto.getPrecio().compareTo(BigDecimal.ZERO) <= 0) {

            throw new IllegalArgumentException(
                    "El precio debe ser mayor que cero.");
        }

        if (producto.getCategoria() == null ||
                producto.getCategoria().getIdCategoria() == null) {

            throw new IllegalArgumentException(
                    "Debe seleccionar una categoría.");
        }
    }

    // OBTENER CATEGORÍA Y VALIDAR SU ESTADO
    private Categoria obtenerCategoria(Integer idCategoria) {

        Categoria categoria = categoriaRepository.findById(idCategoria)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "La categoría no existe: " + idCategoria));

        if (!Boolean.TRUE.equals(categoria.getEstado())) {
            throw new IllegalArgumentException(
                    "La categoría seleccionada está inactiva.");
        }

        return categoria;
    }

    // CONVERTIR PRODUCTO A DTO
    private ProductoDTO convertirDTO(Producto producto) {

        CategoriaDTO categoriaDTO = new CategoriaDTO(
                producto.getCategoria().getIdCategoria(),
                producto.getCategoria().getNombre()
        );

        return new ProductoDTO(
                producto.getIdProducto(),
                producto.getNombre(),
                producto.getDescripcion(),
                producto.getPrecio(),
                producto.getDisponible(),
                categoriaDTO
        );
    }
}
