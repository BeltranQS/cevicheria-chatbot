package com.cevicheria.chatbot.controller;

import com.cevicheria.chatbot.dto.ProductoCatalogoDTO;
import com.cevicheria.chatbot.service.ProductoCatalogoService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/catalogo")
@CrossOrigin(origins = "http://localhost:4200")
public class ProductoCatalogoController {

    private final ProductoCatalogoService productoCatalogoService;

    public ProductoCatalogoController(
            ProductoCatalogoService productoCatalogoService) {
        this.productoCatalogoService = productoCatalogoService;
    }

    // Listar todos los productos disponibles
    @GetMapping("/productos")
    public List<ProductoCatalogoDTO> listarProductos() {
        return productoCatalogoService.listarProductos();
    }

    // Listar productos por categoría
    @GetMapping("/productos/categoria/{idCategoria}")
    public List<ProductoCatalogoDTO> listarPorCategoria(
            @PathVariable Integer idCategoria) {

        return productoCatalogoService.listarPorCategoria(idCategoria);
    }
}