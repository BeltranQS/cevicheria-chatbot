
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import {
  ProductoApiService,
  ProductoCatalogo
} from '../../services/producto-api.service';

interface PlatoDestacado {
  idProducto: number;
  nombre: string;
  descripcion: string;
  precio: number;
  categoria: string;
  imagen: string;
}

@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink
  ],
  templateUrl: './inicio.html',
  styleUrl: './inicio.scss'
})
export class Inicio implements OnInit {

  private productoService = inject(ProductoApiService);

  // ==========================================
  // VARIABLES
  // ==========================================

  platosDestacados: PlatoDestacado[] = [];

  // Fotografía principal del encabezado
  imagenHero = 'assets/imagenes/producto-sin-imagen.png';

  // Estados de carga
  cargando = false;
  errorCarga = '';

  // Imagen alternativa cuando un producto no tiene fotografía
  private readonly imagenFallback =
    'assets/imagenes/producto-sin-imagen.png';

  // ==========================================
  // INICIALIZACIÓN
  // ==========================================

  ngOnInit(): void {
    this.listarPlatosDestacados();
  }

  // ==========================================
  // LISTAR PRODUCTOS DESDE POSTGRESQL
  // ==========================================

  listarPlatosDestacados(): void {

    this.cargando = true;
    this.errorCarga = '';

    this.productoService.listarCatalogoProductos().subscribe({

      next: (respuesta: ProductoCatalogo[]) => {

        // --------------------------------------
        // FILTRAR PRODUCTOS DISPONIBLES
        // --------------------------------------

        const productosDisponibles = respuesta.filter(
          producto => producto.disponible
        );

        // --------------------------------------
        // CARGAR IMAGEN PRINCIPAL DEL ENCABEZADO
        // --------------------------------------

        const productoConImagen = productosDisponibles.find(
          producto =>
            producto.imagenes?.some(
              imagen => imagen.imagenPrincipal && !!imagen.rutaImagen
            ) || !!producto.rutaImagen
        );

        if (productoConImagen) {

          const imagenPrincipal = productoConImagen.imagenes?.find(
            imagen => imagen.imagenPrincipal && !!imagen.rutaImagen
          );

          const rutaHero = imagenPrincipal?.rutaImagen
            || productoConImagen.rutaImagen;

          this.imagenHero = rutaHero
            ? this.productoService.obtenerUrlImagen(rutaHero)
            : this.imagenFallback;

        } else {

          this.imagenHero = this.imagenFallback;

        }

        // --------------------------------------
        // CARGAR PLATOS DESTACADOS
        // --------------------------------------

        this.platosDestacados = productosDisponibles
          .slice(0, 3)
          .map((producto: ProductoCatalogo) => {

            // Buscar fotografía principal
            const imagenPrincipal = producto.imagenes?.find(
              imagen => imagen.imagenPrincipal && !!imagen.rutaImagen
            );

            // Obtener ruta de la imagen
            const rutaImagen = imagenPrincipal?.rutaImagen
              || producto.rutaImagen;

            // Preparar información del producto
            return {

              idProducto: producto.idProducto,

              nombre: producto.nombre,

              descripcion: producto.descripcion
                || 'Disfruta de esta especialidad.',

              precio: Number(producto.precio),

              categoria: producto.categoria || 'Especialidad',

              imagen: rutaImagen
                ? this.productoService.obtenerUrlImagen(rutaImagen)
                : this.imagenFallback

            };

          });

        this.cargando = false;

      },

      error: (error) => {

        console.error(
          'Error al cargar productos desde la base de datos:',
          error
        );

        this.errorCarga =
          'No se pudieron cargar los platos. Inténtalo más tarde.';

        this.cargando = false;

      }

    });

  }

  // ==========================================
  // MANEJAR ERROR DE IMAGEN
  // ==========================================

  imagenNoDisponible(event: Event): void {

    const imagen = event.target as HTMLImageElement;

    imagen.onerror = null;
    imagen.src = this.imagenFallback;

  }

}
