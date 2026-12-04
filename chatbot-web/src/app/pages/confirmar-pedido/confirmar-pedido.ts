
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { PedidoApiService } from '../../services/pedido-api.service';
import {
  ClienteApiService,
  ClientePerfil
} from '../../services/cliente-api.service';

// =============================================
// INTERFAZ: PRODUCTO DEL CARRITO
// =============================================

interface ProductoCarrito {
  id: number;
  nombre: string;
  precio: number;
  cantidad: number;
  imagen: string;
}

// =============================================
// COMPONENTE CONFIRMAR PEDIDO
// =============================================

@Component({
  selector: 'app-confirmar-pedido',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink
  ],
  templateUrl: './confirmar-pedido.html',
  styleUrl: './confirmar-pedido.scss'
})
export class ConfirmarPedido implements OnInit {

  // =========================================
  // VARIABLES
  // =========================================

  productos: ProductoCarrito[] = [];

  enviando = false;
  cargandoPerfil = false;
  perfilCargado = false;

  mensajeErrorPerfil = '';

  // Datos del cliente y entrega
  cliente = {
    idCliente: 0,
    nombre: '',
    telefono: '',
    correo: '',
    tipoEntrega: 'RECOJO',
    direccion: '',
    referencia: '',
    observaciones: ''
  };

  // =========================================
  // CONSTRUCTOR
  // =========================================

  constructor(
    private pedidoService: PedidoApiService,
    private clienteApiService: ClienteApiService,
    private router: Router
  ) {}

  // =========================================
  // INICIALIZACIÓN
  // =========================================

  ngOnInit(): void {

    this.cargarCarrito();

    if (this.productos.length === 0) {
      alert('Tu carrito está vacío.');
      this.router.navigate(['/menu']);
      return;
    }

    this.cargarPerfilCliente();
  }

  // =========================================
  // 1. RECUPERAR PRODUCTOS DEL CARRITO
  // =========================================

  cargarCarrito(): void {

    const datos = localStorage.getItem('carrito');

    try {

      this.productos = datos
        ? JSON.parse(datos)
        : [];

      if (!Array.isArray(this.productos)) {
        this.productos = [];
      }

    } catch (error) {

      console.error(
        'Error al recuperar el carrito:',
        error
      );

      this.productos = [];
    }
  }

  // =========================================
  // 2. CARGAR PERFIL DEL CLIENTE AUTENTICADO
  // GET /api/clientes/mi-perfil
  // =========================================

  cargarPerfilCliente(): void {

    this.cargandoPerfil = true;
    this.perfilCargado = false;
    this.mensajeErrorPerfil = '';

    this.clienteApiService.obtenerMiPerfil().subscribe({

      next: (perfil: ClientePerfil) => {

        this.cliente.idCliente = perfil.idCliente;
        this.cliente.nombre = perfil.nombre;
        this.cliente.telefono = perfil.telefono;
        this.cliente.correo = perfil.correo || '';

        this.perfilCargado = true;
        this.cargandoPerfil = false;

        console.log(
          'Perfil del cliente cargado:',
          perfil
        );
      },

      error: (error: HttpErrorResponse) => {

        console.error(
          'Error al cargar el perfil:',
          error
        );

        this.cargandoPerfil = false;
        this.perfilCargado = false;

        if (error.status === 401) {

          alert(
            'Tu sesión ha expirado. Inicia sesión nuevamente.'
          );

          this.router.navigate(['/login'], {
            queryParams: {
              returnUrl: '/confirmar-pedido'
            }
          });

          return;
        }

        if (error.status === 403) {

          this.mensajeErrorPerfil =
            'Tu usuario no tiene permiso para consultar este perfil.';

        } else {

          this.mensajeErrorPerfil =
            error.error?.mensaje ||
            'No se pudieron cargar tus datos personales. Intenta nuevamente.';
        }
      }

    });
  }

  // =========================================
  // 3. CALCULAR TOTAL DEL PEDIDO
  // =========================================

  get total(): number {

    return this.productos.reduce(
      (suma, producto) =>
        suma + producto.precio * producto.cantidad,
      0
    );
  }

  // =========================================
  // 4. CALCULAR CANTIDAD TOTAL DE PRODUCTOS
  // =========================================

  get cantidadTotal(): number {

    return this.productos.reduce(
      (suma, producto) =>
        suma + producto.cantidad,
      0
    );
  }

  // =========================================
  // 5. CONFIRMAR PEDIDO
  // =========================================

  confirmarPedido(): void {

    // Evitar múltiples envíos
    if (this.enviando) {
      return;
    }

    // Verificar que el perfil esté cargado
    if (!this.perfilCargado) {

      alert(
        'Espera mientras se cargan tus datos personales.'
      );

      return;
    }

    // Verificar carrito
    if (this.productos.length === 0) {

      alert('Tu carrito está vacío.');

      this.router.navigate(['/menu']);

      return;
    }

    // =====================================
    // VALIDAR DATOS DEL CLIENTE
    // =====================================

    if (
      !this.cliente.nombre.trim() ||
      !this.cliente.telefono.trim()
    ) {

      alert(
        'No se encontraron tus datos personales completos.'
      );

      return;
    }

    // Validar celular peruano
    if (!/^9[0-9]{8}$/.test(this.cliente.telefono)) {

      alert(
        'El teléfono registrado en tu perfil no es válido.'
      );

      return;
    }

    // =====================================
    // VALIDAR TIPO DE ENTREGA
    // =====================================

    if (
      this.cliente.tipoEntrega === 'DELIVERY' &&
      !this.cliente.direccion.trim()
    ) {

      alert(
        'Ingresa la dirección de entrega.'
      );

      return;
    }

    // =====================================
    // PREPARAR DIRECCIÓN DE ENTREGA
    // =====================================

    let direccionCompleta: string | null = null;

    if (this.cliente.tipoEntrega === 'DELIVERY') {

      direccionCompleta = [
        this.cliente.direccion.trim(),
        this.cliente.referencia.trim()
      ]
        .filter(valor => valor.length > 0)
        .join(' - ');
    }

    // =====================================
    // PREPARAR DATOS PARA SPRING BOOT
    // =====================================

    const datosPedido = {

      // Datos del perfil autenticado
      nombre: this.cliente.nombre.trim(),
      telefono: this.cliente.telefono.trim(),
      correo: this.cliente.correo || null,

      // Información de entrega
      tipoEntrega: this.cliente.tipoEntrega,
      direccionEntrega: direccionCompleta,

      // Observaciones generales
      observacion: this.cliente.observaciones.trim(),

      // Productos seleccionados
      detalles: this.productos.map(producto => ({

        idProducto: producto.id,

        cantidad: producto.cantidad,

        observacion: ''

      }))
    };

    // =====================================
    // INICIAR REGISTRO DEL PEDIDO
    // =====================================

    this.enviando = true;

    this.pedidoService.registrarPedido(datosPedido).subscribe({

      // ===================================
      // RESPUESTA EXITOSA
      // ===================================

      next: (respuesta) => {

        console.log(
          'Pedido registrado correctamente:',
          respuesta
        );

        // Preparar comprobante de confirmación
        const comprobante = {

          idPedido: respuesta.idPedido,

          idCliente: respuesta.idCliente,

          nombre:
            respuesta.nombreCliente ||
            datosPedido.nombre,

          telefono:
            respuesta.telefonoCliente ||
            datosPedido.telefono,

          correo:
            respuesta.correoCliente ||
            this.cliente.correo,

          tipoEntrega: respuesta.tipoEntrega,

          direccionEntrega:
            respuesta.direccionEntrega,

          productos: this.productos,

          cantidadTotal: this.cantidadTotal,

          subtotal: this.total,

          costoDelivery: respuesta.costoDelivery,

          total: respuesta.total,

          estado: respuesta.estado,

          fechaPedido: respuesta.fechaPedido
        };

        // Guardar comprobante
        localStorage.setItem(
          'pedidoConfirmado',
          JSON.stringify(comprobante)
        );

        // Vaciar carrito únicamente
        // después de confirmar el registro
        localStorage.removeItem('carrito');

        // Redirigir a pantalla de pedido confirmado
        this.router.navigate([
          '/pedido-confirmado'
        ]);
      },

      // ===================================
      // ERROR AL REGISTRAR PEDIDO
      // ===================================

      error: (error: HttpErrorResponse) => {

        console.error(
          'Error al registrar pedido:',
          error
        );

        const mensaje =
          error.error?.mensaje ||
          'No se pudo registrar el pedido. Verifica la conexión con el servidor.';

        alert(mensaje);

        // Permitir volver a intentar
        this.enviando = false;
      }

    });
  }

}
