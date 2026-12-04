
import {
  Component,
  OnInit,
  OnDestroy,
  HostListener,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

// ==========================================
// INTERFACES DE LA API
// ==========================================

interface ImagenProductoAPI {
  idImagen?: number;
  rutaImagen: string;
  imagenPrincipal: boolean;
  orden: number;
}

interface ProductoAPI {
  idProducto: number;
  idCategoria: number;
  categoria: string;
  nombre: string;
  descripcion: string;
  precio: number;
  disponible: boolean;
  rutaImagen: string | null;
  imagenes?: ImagenProductoAPI[];
}

// ==========================================
// INTERFAZ DEL PRODUCTO PARA EL MENÚ
// ==========================================

interface Producto {
  id: number;
  nombre: string;
  descripcion: string;
  precio: number;
  categoria: string;

  // Imagen principal
  imagen: string;

  // Galería completa
  imagenes: string[];

  // Fotografía seleccionada en la tarjeta
  imagenActual: string;
  indiceImagenActual: number;

  disponible: boolean;
}

// ==========================================
// COMPONENTE MENU
// ==========================================

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './menu.html',
  styleUrl: './menu.scss'
})
export class Menu implements OnInit, OnDestroy {

  private http = inject(HttpClient);

  private apiUrl =
    'http://localhost:8080/api/catalogo/productos';

  private servidorImagenes =
    'http://localhost:8080';

  private readonly imagenFallback =
    'assets/imagenes/producto-sin-imagen.png';

  // ==========================================
  // CONTROL DEL DESPLAZAMIENTO DE LA PÁGINA
  // ==========================================

  private overflowAnterior = '';

  private scrollBloqueado = false;

  // ==========================================
  // CONTROL DE DESLIZAMIENTO TÁCTIL (SWIPE)
  // ==========================================

  private touchStartX = 0;
  private touchStartY = 0;

  private readonly distanciaMinimaSwipe = 50;

  // ==========================================
  // CATEGORÍA SELECCIONADA
  // ==========================================

  categoriaSeleccionada = 'Todos';

  cargando = false;
  errorCarga = '';

  // ==========================================
  // CATEGORÍAS
  // ==========================================

  categorias = [
    'Todos',
    'Ceviches',
    'Entradas',
    'Arroces',
    'Jaleas',
    'Bebidas'
  ];

  productos: Producto[] = [];

  // ==========================================
  // VISOR AMPLIADO DE FOTOGRAFÍAS
  // ==========================================

  productoEnVisor: Producto | null = null;

  indiceVisor = 0;

  // ==========================================
  // INICIALIZACIÓN
  // ==========================================

  ngOnInit(): void {

    this.listarProductos();

  }

  // ==========================================
  // LISTAR PRODUCTOS DEL CATÁLOGO
  // ==========================================

  listarProductos(): void {

    this.cargando = true;
    this.errorCarga = '';

    this.http.get<ProductoAPI[]>(this.apiUrl).subscribe({

      next: (respuesta) => {

        this.productos = respuesta.map(producto => {

          // Ordenar fotografías según el orden guardado
          const galeriaOrdenada = [
            ...(producto.imagenes || [])
          ].sort((a, b) => a.orden - b.orden);

          // Buscar imagen principal independientemente
          // de su posición en la galería
          const principal = galeriaOrdenada.find(
            imagen => imagen.imagenPrincipal === true
          );

          // Construir las URL de todas las fotografías
          const rutasImagenes = galeriaOrdenada
            .map(imagen =>
              this.obtenerUrlImagen(imagen.rutaImagen)
            )
            .filter(ruta => ruta !== '');

          // Determinar imagen principal
          const imagenPrincipal = principal
            ? this.obtenerUrlImagen(principal.rutaImagen)
            : producto.rutaImagen
              ? this.obtenerUrlImagen(producto.rutaImagen)
              : this.imagenFallback;

          // Si no existe galería, utilizar la imagen principal
          const imagenes = rutasImagenes.length > 0
            ? rutasImagenes
            : [imagenPrincipal];

          // Identificar posición de imagen principal
          const indicePrincipal = rutasImagenes.indexOf(
            imagenPrincipal
          );

          const indiceInicial = indicePrincipal >= 0
            ? indicePrincipal
            : 0;

          return {

            id: producto.idProducto,

            nombre: producto.nombre,

            descripcion: producto.descripcion || '',

            precio: Number(producto.precio),

            categoria: producto.categoria,

            imagen: imagenPrincipal,

            imagenes: imagenes,

            imagenActual: imagenPrincipal,

            indiceImagenActual: indiceInicial,

            disponible: producto.disponible

          };

        });

        this.cargando = false;

      },

      error: (error) => {

        console.error(
          'Error al cargar productos:',
          error
        );

        this.errorCarga =
          'No se pudo cargar la carta. Verifica que el servidor esté funcionando.';

        this.cargando = false;

      }

    });

  }

  // ==========================================
  // CONSTRUIR URL DE LAS FOTOGRAFÍAS
  // ==========================================

  obtenerUrlImagen(
    rutaImagen: string | null | undefined
  ): string {

    if (!rutaImagen) {
      return '';
    }

    if (rutaImagen.startsWith('http')) {
      return rutaImagen;
    }

    return `${this.servidorImagenes}${rutaImagen.startsWith('/') ? '' : '/'}${rutaImagen}`;

  }

  // ==========================================
  // FILTRAR PRODUCTOS POR CATEGORÍA
  // ==========================================

  get productosFiltrados(): Producto[] {

    if (this.categoriaSeleccionada === 'Todos') {
      return this.productos;
    }

    return this.productos.filter(
      producto =>
        producto.categoria === this.categoriaSeleccionada
    );

  }

  // ==========================================
  // SELECCIONAR CATEGORÍA
  // ==========================================

  seleccionarCategoria(categoria: string): void {

    this.categoriaSeleccionada = categoria;

  }

  // ==========================================
  // CAMBIAR FOTOGRAFÍA EN LA TARJETA
  // ==========================================

  seleccionarImagen(
    producto: Producto,
    indice: number
  ): void {

    if (
      indice < 0 ||
      indice >= producto.imagenes.length
    ) {
      return;
    }

    producto.indiceImagenActual = indice;

    producto.imagenActual =
      producto.imagenes[indice];

  }

  // ==========================================
  // BLOQUEAR DESPLAZAMIENTO DE LA PÁGINA
  // ==========================================

  private bloquearScroll(): void {

    if (this.scrollBloqueado) {
      return;
    }

    // Guardar el valor original
    this.overflowAnterior = document.body.style.overflow;

    // Bloquear desplazamiento
    document.body.style.overflow = 'hidden';

    this.scrollBloqueado = true;

  }

  // ==========================================
  // RESTAURAR DESPLAZAMIENTO DE LA PÁGINA
  // ==========================================

  private restaurarScroll(): void {

    if (!this.scrollBloqueado) {
      return;
    }

    // Restaurar el valor anterior
    document.body.style.overflow = this.overflowAnterior;

    this.scrollBloqueado = false;

  }

  // ==========================================
  // ABRIR VISOR DE FOTOGRAFÍAS
  // ==========================================

  abrirVisor(producto: Producto): void {

    this.bloquearScroll();

    this.productoEnVisor = producto;

    this.indiceVisor =
      producto.indiceImagenActual;

    // Reiniciar coordenadas táctiles
    this.cancelarDeslizamiento();

  }

  // ==========================================
  // CERRAR VISOR
  // ==========================================

  cerrarVisor(): void {

    this.productoEnVisor = null;

    this.indiceVisor = 0;

    this.cancelarDeslizamiento();

    // Recuperar desplazamiento del menú
    this.restaurarScroll();

  }

  // ==========================================
  // FOTOGRAFÍA ANTERIOR
  // ==========================================

  anteriorVisor(): void {

    if (!this.productoEnVisor) {
      return;
    }

    const total =
      this.productoEnVisor.imagenes.length;

    if (total <= 1) {
      return;
    }

    this.indiceVisor =
      (this.indiceVisor - 1 + total) % total;

  }

  // ==========================================
  // FOTOGRAFÍA SIGUIENTE
  // ==========================================

  siguienteVisor(): void {

    if (!this.productoEnVisor) {
      return;
    }

    const total =
      this.productoEnVisor.imagenes.length;

    if (total <= 1) {
      return;
    }

    this.indiceVisor =
      (this.indiceVisor + 1) % total;

  }

  // ==========================================
  // INICIAR DESLIZAMIENTO TÁCTIL
  // ==========================================

  iniciarDeslizamiento(event: TouchEvent): void {

    if (!this.productoEnVisor) {
      return;
    }

    if (event.touches.length !== 1) {
      return;
    }

    this.touchStartX = event.touches[0].clientX;

    this.touchStartY = event.touches[0].clientY;

  }

  // ==========================================
  // FINALIZAR DESLIZAMIENTO TÁCTIL
  // ==========================================

  finalizarDeslizamiento(event: TouchEvent): void {

    if (!this.productoEnVisor) {
      return;
    }

    if (event.changedTouches.length !== 1) {
      return;
    }

    const touchEndX = event.changedTouches[0].clientX;

    const touchEndY = event.changedTouches[0].clientY;

    const diferenciaX = touchEndX - this.touchStartX;

    const diferenciaY = touchEndY - this.touchStartY;

    // Evitar confundir desplazamientos verticales
    // con movimientos horizontales

    if (
      Math.abs(diferenciaX) <
      this.distanciaMinimaSwipe
    ) {
      return;
    }

    if (
      Math.abs(diferenciaX) <= Math.abs(diferenciaY)
    ) {
      return;
    }

    // Deslizar hacia la izquierda:
    // siguiente fotografía

    if (diferenciaX < 0) {

      this.siguienteVisor();

    }

    // Deslizar hacia la derecha:
    // fotografía anterior

    else {

      this.anteriorVisor();

    }

    this.cancelarDeslizamiento();

  }

  // ==========================================
  // CANCELAR DESLIZAMIENTO
  // ==========================================

  cancelarDeslizamiento(): void {

    this.touchStartX = 0;

    this.touchStartY = 0;

  }

  // ==========================================
  // NAVEGACIÓN MEDIANTE TECLADO
  // ==========================================

  @HostListener('document:keydown', ['$event'])
  manejarTeclado(event: KeyboardEvent): void {

    // Si el visor está cerrado, no hacer nada
    if (!this.productoEnVisor) {
      return;
    }

    // FLECHA IZQUIERDA: fotografía anterior
    if (event.key === 'ArrowLeft') {

      event.preventDefault();

      this.anteriorVisor();

      return;
    }

    // FLECHA DERECHA: fotografía siguiente
    if (event.key === 'ArrowRight') {

      event.preventDefault();

      this.siguienteVisor();

      return;
    }

    // ESCAPE: cerrar visor
    if (event.key === 'Escape') {

      event.preventDefault();

      this.cerrarVisor();

    }

  }

  // ==========================================
  // OBTENER FOTOGRAFÍA ACTUAL DEL VISOR
  // ==========================================

  get imagenVisorActual(): string {

    if (!this.productoEnVisor) {
      return this.imagenFallback;
    }

    return this.productoEnVisor.imagenes[
      this.indiceVisor
    ] || this.imagenFallback;

  }

  // ==========================================
  // AGREGAR PRODUCTO AL CARRITO
  // ==========================================

  agregarAlCarrito(producto: Producto): void {

    if (!producto.disponible) {

      alert(
        'Este producto no está disponible actualmente.'
      );

      return;
    }

    const carrito = JSON.parse(
      localStorage.getItem('carrito') || '[]'
    );

    const existente = carrito.find(
      (item: any) => item.id === producto.id
    );

    if (existente) {

      existente.cantidad++;

    } else {

      carrito.push({

        ...producto,

        // Guardar la imagen principal en el carrito
        imagen: producto.imagen,

        cantidad: 1

      });

    }

    localStorage.setItem(
      'carrito',
      JSON.stringify(carrito)
    );

    alert(
      `${producto.nombre} agregado al carrito.`
    );

  }

  // ==========================================
  // DESTRUIR COMPONENTE
  // ==========================================

  ngOnDestroy(): void {

    // Evitar dejar bloqueada la página
    // si el usuario cambia de ruta con el visor abierto

    this.restaurarScroll();

  }

}
