
package com.cevicheria.chatbot.controller;

import com.cevicheria.chatbot.dto.ProductoDTO;
import com.cevicheria.chatbot.entity.Producto;
import com.cevicheria.chatbot.service.ProductoService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/productos")
@CrossOrigin(origins = "http://localhost:4200")
public class ProductoController {

    private final ProductoService productoService;

    public ProductoController(ProductoService productoService) {
        this.productoService = productoService;
    }

    // LISTAR TODOS
    @GetMapping
    public ResponseEntity<List<ProductoDTO>> listar() {
        return ResponseEntity.ok(productoService.listar());
    }

    // BUSCAR POR ID
    @GetMapping("/{id}")
    public ResponseEntity<ProductoDTO> buscarPorId(
            @PathVariable Integer id) {

        return ResponseEntity.ok(
                productoService.buscarPorId(id));
    }

    // BUSCAR POR CATEGORÍA
    @GetMapping("/categoria/{idCategoria}")
    public ResponseEntity<List<ProductoDTO>> buscarPorCategoria(
            @PathVariable Integer idCategoria) {

        return ResponseEntity.ok(
                productoService.buscarPorCategoria(idCategoria));
    }

    // BUSCAR POR NOMBRE
    @GetMapping("/buscar")
    public ResponseEntity<List<ProductoDTO>> buscarPorNombre(
            @RequestParam String nombre) {

        return ResponseEntity.ok(
                productoService.buscarPorNombre(nombre));
    }

    // REGISTRAR
    @PostMapping
    public ResponseEntity<ProductoDTO> guardar(
            @RequestBody Producto producto) {

        return ResponseEntity.ok(
                productoService.guardar(producto));
    }

    // ACTUALIZAR
    @PutMapping("/{id}")
    public ResponseEntity<ProductoDTO> actualizar(
            @PathVariable Integer id,
            @RequestBody Producto producto) {

        return ResponseEntity.ok(
                productoService.actualizar(id, producto));
    }

    // CAMBIAR DISPONIBILIDAD
    @PatchMapping("/{id}/disponibilidad")
    public ResponseEntity<ProductoDTO> cambiarDisponibilidad(
            @PathVariable Integer id,
            @RequestParam Boolean disponible) {

        return ResponseEntity.ok(
                productoService.cambiarDisponibilidad(id, disponible));
    }

    // ELIMINACIÓN LÓGICA
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(
            @PathVariable Integer id) {

        productoService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
