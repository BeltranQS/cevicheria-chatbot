
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

// =========================================
// INTERFAZ DEL PRODUCTO EN EL CARRITO
// =========================================

interface ProductoCarrito {
  id: number;
  nombre: string;
  descripcion: string;
  precio: number;
  categoria: string;
  imagen: string;
  disponible: boolean;
  cantidad: number;
}

// =========================================
// COMPONENTE CARRITO
// =========================================

@Component({
  selector: 'app-carrito',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './carrito.html',
  styleUrl: './carrito.scss'
})
export class Carrito implements OnInit {

  productos: ProductoCarrito[] = [];

  private readonly claveCarrito = 'carrito';

  private readonly servidorImagenes = 'http://localhost:8080';

  private readonly imagenFallback =
    'assets/imagenes/producto-sin-imagen.png';

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  // =========================================
  // INICIALIZACIÓN
  // =========================================

  ngOnInit(): void {
    this.cargarCarrito();
  }

  // =========================================
  // CARGAR CARRITO
  // =========================================

  cargarCarrito(): void {

    try {

      const datos = localStorage.getItem(this.claveCarrito);

      if (!datos) {
        this.productos = [];
        return;
      }

      const productosGuardados = JSON.parse(datos);

      if (!Array.isArray(productosGuardados)) {
        this.productos = [];
        this.guardarCarrito();
        return;
      }

      this.productos = productosGuardados

        .filter((producto: any) =>
          producto &&
          Number.isFinite(Number(producto.id)) &&
          Number.isFinite(Number(producto.precio)) &&
          Number(producto.precio) >= 0
        )

        .map((producto: any): ProductoCarrito => ({

          id: Number(producto.id),

          nombre: String(producto.nombre ?? 'Producto'),

          descripcion: String(producto.descripcion ?? ''),

          precio: Number(producto.precio),

          categoria: String(producto.categoria ?? ''),

          imagen: String(producto.imagen ?? ''),

          disponible: producto.disponible !== false,

          cantidad: Math.max(
            1,
            Math.floor(Number(producto.cantidad) || 1)
          )

        }));

      this.guardarCarrito();

    } catch (error) {

      console.error('Error al cargar el carrito:', error);

      this.productos = [];

      localStorage.removeItem(this.claveCarrito);

    }
  }

  // =========================================
  // GUARDAR CARRITO
  // =========================================

  guardarCarrito(): void {

    try {

      if (this.productos.length === 0) {

        localStorage.removeItem(this.claveCarrito);

        return;
      }

      localStorage.setItem(
        this.claveCarrito,
        JSON.stringify(this.productos)
      );

    } catch (error) {

      console.error('Error al guardar el carrito:', error);

      alert(
        'No se pudo guardar el carrito. Revisa el almacenamiento del navegador.'
      );

    }
  }

  // =========================================
  // AUMENTAR CANTIDAD
  // =========================================

  aumentarCantidad(producto: ProductoCarrito): void {

    if (!producto.disponible) {

      alert('Este producto no está disponible actualmente.');

      return;
    }

    producto.cantidad++;

    this.guardarCarrito();

  }

  // =========================================
  // DISMINUIR CANTIDAD
  // =========================================

  disminuirCantidad(producto: ProductoCarrito): void {

    if (producto.cantidad > 1) {

      producto.cantidad--;

      this.guardarCarrito();

    }

  }

  // =========================================
  // ELIMINAR PRODUCTO
  // =========================================

  eliminarProducto(id: number): void {

    const producto = this.productos.find(p => p.id === id);

    if (!producto) {
      return;
    }

    const confirmar = window.confirm(
      `¿Deseas eliminar "${producto.nombre}" del carrito?`
    );

    if (!confirmar) {
      return;
    }

    this.productos = this.productos.filter(
      producto => producto.id !== id
    );

    this.guardarCarrito();

  }

  // =========================================
  // VACIAR CARRITO
  // =========================================

  vaciarCarrito(): void {

    if (this.productos.length === 0) {
      return;
    }

    const confirmar = window.confirm(
      '¿Estás seguro de que deseas vaciar todo el carrito?'
    );

    if (!confirmar) {
      return;
    }

    this.productos = [];

    localStorage.removeItem(this.claveCarrito);

  }

  // =========================================
  // SUBTOTAL POR PRODUCTO
  // =========================================

  subtotal(producto: ProductoCarrito): number {

    return producto.precio * producto.cantidad;

  }

  // =========================================
  // TOTAL DE LA COMPRA
  // =========================================

  get total(): number {

    return this.productos.reduce(
      (acumulado, producto) =>
        acumulado + this.subtotal(producto),
      0
    );

  }

  // =========================================
  // CANTIDAD TOTAL DE PRODUCTOS
  // =========================================

  get cantidadTotal(): number {

    return this.productos.reduce(
      (acumulado, producto) =>
        acumulado + producto.cantidad,
      0
    );

  }

  // =========================================
  // OBTENER URL DE IMAGEN
  // =========================================

  obtenerUrlImagen(
    ruta: string | null | undefined
  ): string {

    if (!ruta) {
      return this.imagenFallback;
    }

    if (
      ruta.startsWith('http://') ||
      ruta.startsWith('https://')
    ) {
      return ruta;
    }

    return `${this.servidorImagenes}${ruta.startsWith('/') ? ruta : '/' + ruta}`;

  }

  // =========================================
  // IMAGEN ALTERNATIVA SI FALLA LA CARGA
  // =========================================

  imagenError(event: Event): void {

    const imagen = event.target as HTMLImageElement;

    imagen.onerror = null;

    imagen.src = this.imagenFallback;

  }

  // =========================================
  // CONTINUAR CON EL PEDIDO
  // =========================================

  continuarPedido(): void {

    // Validar carrito vacío.
    if (this.productos.length === 0) {

      alert(
        'Tu carrito está vacío. Agrega productos antes de continuar.'
      );

      return;
    }

    // Validar disponibilidad de productos.
    const hayProductosNoDisponibles = this.productos.some(
      producto => !producto.disponible
    );

    if (hayProductosNoDisponibles) {

      alert(
        'Hay productos no disponibles. Elimínalos antes de continuar.'
      );

      return;
    }

    // Si no inició sesión, redirigir al login.
    // El carrito permanece guardado en localStorage.
    if (!this.authService.estaAutenticado()) {

      this.router.navigate(['/login'], {
        queryParams: {
          returnUrl: '/confirmar-pedido'
        }
      });

      return;
    }

    // Solamente los clientes pueden registrar pedidos.
    if (!this.authService.tieneRol('CLIENTE')) {

      alert(
        'Esta opción está disponible únicamente para clientes.'
      );

      this.router.navigate(['/menu']);

      return;
    }

    // Cliente autenticado: continuar con la confirmación.
    this.router.navigate(['/confirmar-pedido']);

  }

}
