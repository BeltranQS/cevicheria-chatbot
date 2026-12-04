
package com.cevicheria.chatbot.controller;

import com.cevicheria.chatbot.entity.ProductoImagen;
import com.cevicheria.chatbot.service.ProductoImagenService;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/productos")
@CrossOrigin(origins = "*")
public class ProductoImagenController {

    private final ProductoImagenService imagenService;

    public ProductoImagenController(
            ProductoImagenService imagenService) {

        this.imagenService = imagenService;
    }

    // ==========================================
    // LISTAR IMAGENES DE UN PRODUCTO
    // GET /api/productos/{idProducto}/imagenes
    // ==========================================

    @GetMapping("/{idProducto}/imagenes")
    public ResponseEntity<List<ProductoImagen>> listar(
            @PathVariable Integer idProducto) {

        return ResponseEntity.ok(
                imagenService.listarPorProducto(idProducto)
        );
    }

    // ==========================================
    // BUSCAR IMAGEN PRINCIPAL
    // GET /api/productos/{idProducto}/imagen-principal
    // ==========================================

    @GetMapping("/{idProducto}/imagen-principal")
    public ResponseEntity<ProductoImagen> buscarPrincipal(
            @PathVariable Integer idProducto) {

        ProductoImagen imagen =
                imagenService.buscarPrincipal(idProducto);

        if (imagen == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(imagen);
    }

    // ==========================================
    // SUBIR IMAGEN
    // POST /api/productos/{idProducto}/imagenes
    // ==========================================

    @PostMapping(
            value = "/{idProducto}/imagenes",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<ProductoImagen> subir(
            @PathVariable Integer idProducto,
            @RequestParam("archivo") MultipartFile archivo,
            @RequestParam(defaultValue = "false") Boolean imagenPrincipal,
            @RequestParam(defaultValue = "0") Integer orden) {

        ProductoImagen imagen =
                imagenService.guardarArchivo(
                        idProducto,
                        archivo,
                        imagenPrincipal,
                        orden
                );

        return ResponseEntity.ok(imagen);
    }

    // ==========================================
    // CAMBIAR IMAGEN PRINCIPAL
    // PATCH /api/productos/imagenes/{idImagen}/principal
    // ==========================================

    @PatchMapping("/imagenes/{idImagen}/principal")
    public ResponseEntity<ProductoImagen> establecerPrincipal(
            @PathVariable Long idImagen) {

        ProductoImagen imagen =
                imagenService.establecerPrincipal(idImagen);

        return ResponseEntity.ok(imagen);
    }

    // ==========================================
    // ACTUALIZAR ORDEN DE LAS FOTOGRAFIAS
    // PUT /api/productos/{idProducto}/imagenes/orden
    // ==========================================

    @PutMapping("/{idProducto}/imagenes/orden")
    public ResponseEntity<List<ProductoImagen>> actualizarOrden(
            @PathVariable Integer idProducto,
            @RequestBody List<Long> idsImagenes) {

        List<ProductoImagen> imagenes =
                imagenService.actualizarOrden(
                        idProducto,
                        idsImagenes
                );

        return ResponseEntity.ok(imagenes);
    }

    // ==========================================
    // ELIMINAR IMAGEN
    // DELETE /api/productos/imagenes/{idImagen}
    // ==========================================

    @DeleteMapping("/imagenes/{idImagen}")
    public ResponseEntity<Void> eliminar(
            @PathVariable Long idImagen) {

        imagenService.eliminar(idImagen);

        return ResponseEntity.noContent().build();
    }
}
