
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { AuthService } from '../../core/services/auth.service';

import {
  PedidoApiService,
  PedidoResponse,
  DetallePedido,
  HistorialEstadoPedido,
  CotizacionDeliveryRequest
} from '../../services/pedido-api.service';

@Component({
  selector: 'app-pedidos',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './pedidos.html',
  styleUrl: './pedidos.scss'
})
export class Pedidos implements OnInit {

  // =========================================
  // IDENTIFICACIÓN DEL USUARIO
  // =========================================

  esCliente = false;
  esAdministrador = false;
  esPersonal = false;

  get accesoAdministrativo(): boolean {
    return this.esAdministrador || this.esPersonal;
  }

  // =========================================
  // LISTADO DE PEDIDOS
  // =========================================

  pedidos: PedidoResponse[] = [];
  pedidosFiltrados: PedidoResponse[] = [];

  buscando = '';
  filtroEstado = 'TODOS';

  cargando = false;
  error = '';

  // =========================================
  // ACTUALIZACIÓN DE PEDIDOS
  // =========================================

  actualizandoId: number | null = null;
  actualizandoDeliveryId: number | null = null;

  // =========================================
  // MODAL DE DETALLES
  // =========================================

  mostrarModalDetalles = false;

  pedidoSeleccionado: PedidoResponse | null = null;

  detallesPedido: DetallePedido[] = [];

  cargandoDetalles = false;
  errorDetalles = '';

  // =========================================
  // HISTORIAL DE ESTADOS
  // =========================================

  historialPedido: HistorialEstadoPedido[] = [];

  cargandoHistorial = false;
  errorHistorial = '';

  // =========================================
  // COTIZACIÓN DELIVERY
  // =========================================

  zonaDelivery: 'CERCANO' | 'LEJANO' | 'MUY_LEJANO' = 'CERCANO';

  costoDelivery: number | null = null;

  errorCotizacion = '';
  mensajeCotizacion = '';

  // =========================================
  // CONSTRUCTOR
  // =========================================

  constructor(
    private pedidoService: PedidoApiService,
    private authService: AuthService
  ) {}

  // =========================================
  // INICIALIZACIÓN
  // =========================================

  ngOnInit(): void {

    this.esCliente = this.authService.tieneRol('CLIENTE');

    this.esAdministrador =
      this.authService.tieneRol('ADMINISTRADOR');

    this.esPersonal =
      this.authService.tieneRol('PERSONAL');

    // Cargar pedidos según el rol.
    this.listarPedidos();
  }

  // =========================================
  // LISTAR PEDIDOS SEGÚN EL ROL
  // =========================================

  listarPedidos(): void {

    this.cargando = true;
    this.error = '';

    // CLIENTE: solamente sus propios pedidos.
    // ADMINISTRADOR / PERSONAL: todos los pedidos.
    if (!this.esCliente && !this.accesoAdministrativo) {
      this.error = 'No tienes permisos para consultar pedidos.';
      this.cargando = false;
      return;
    }

    const solicitud = this.esCliente
      ? this.pedidoService.listarMisPedidos()
      : this.pedidoService.listarPedidos();

    solicitud.subscribe({

      next: respuesta => {

        this.pedidos = respuesta ?? [];

        this.aplicarFiltros();

        this.cargando = false;
      },

      error: error => {

        console.error('Error al listar pedidos:', error);

        if (error.status === 401) {
          this.error =
            'Tu sesión ha expirado. Inicia sesión nuevamente.';
        } else if (error.status === 403) {
          this.error =
            'No tienes permiso para consultar estos pedidos.';
        } else {
          this.error =
            'No se pudieron cargar los pedidos. Intenta nuevamente.';
        }

        this.pedidos = [];
        this.pedidosFiltrados = [];

        this.cargando = false;
      }
    });
  }

  // =========================================
  // FILTROS Y BÚSQUEDA
  // =========================================

  aplicarFiltros(): void {

    const texto = this.buscando.trim().toLowerCase();

    this.pedidosFiltrados = this.pedidos.filter(pedido => {

      const coincideEstado =
        this.filtroEstado === 'TODOS' ||
        pedido.estado === this.filtroEstado;

      const coincideBusqueda =

        pedido.idPedido.toString().includes(texto) ||

        (pedido.idCliente?.toString() ?? '').includes(texto) ||

        (pedido.nombreCliente ?? '').toLowerCase().includes(texto) ||

        (pedido.telefonoCliente ?? '').toLowerCase().includes(texto) ||

        (pedido.correoCliente ?? '').toLowerCase().includes(texto);

      return coincideEstado && coincideBusqueda;
    });
  }

  // =========================================
  // OBTENER SIGUIENTE ESTADO
  // =========================================

  obtenerSiguienteEstado(estadoActual: string): string | null {

    const flujo: Record<string, string> = {
      PENDIENTE: 'CONFIRMADO',
      CONFIRMADO: 'PREPARANDO',
      PREPARANDO: 'LISTO',
      LISTO: 'ENTREGADO'
    };

    return flujo[estadoActual.toUpperCase()] ?? null;
  }

  // =========================================
  // ESTADOS DISPONIBLES
  // =========================================

  estadosDisponibles(pedido: PedidoResponse): string[] {

    const estado = pedido.estado.toUpperCase();

    const tipoEntrega = pedido.tipoEntrega?.toUpperCase();

    switch (estado) {

      case 'PENDIENTE':

        // Delivery debe cotizarse antes de confirmar.
        if (
          tipoEntrega === 'DELIVERY' &&
          !pedido.fechaCotizacionDelivery
        ) {
          return ['PENDIENTE', 'CANCELADO'];
        }

        return ['PENDIENTE', 'CONFIRMADO', 'CANCELADO'];

      case 'CONFIRMADO':
        return ['CONFIRMADO', 'PREPARANDO', 'CANCELADO'];

      case 'PREPARANDO':
        return ['PREPARANDO', 'LISTO'];

      case 'LISTO':
        return ['LISTO', 'ENTREGADO'];

      case 'ENTREGADO':
      case 'CANCELADO':
        return [estado];

      default:
        return [estado];
    }
  }

  // =========================================
  // VALIDAR CAMBIO DE ESTADO
  // =========================================

  puedeCambiarEstado(
    pedido: PedidoResponse,
    nuevoEstado: string
  ): boolean {

    // Solo administrador y personal pueden cambiar estados.
    if (!this.accesoAdministrativo) {
      return false;
    }

    const estadoActual = pedido.estado.toUpperCase();
    const estadoNuevo = nuevoEstado.toUpperCase();

    // No modificar pedidos finalizados.
    if (
      estadoActual === 'ENTREGADO' ||
      estadoActual === 'CANCELADO'
    ) {
      return estadoActual === estadoNuevo;
    }

    if (estadoActual === estadoNuevo) {
      return true;
    }

    const estadosPermitidos = this.estadosDisponibles(pedido);

    if (!estadosPermitidos.includes(estadoNuevo)) {
      return false;
    }

    // Delivery requiere cotización para confirmar.
    if (
      estadoNuevo === 'CONFIRMADO' &&
      pedido.tipoEntrega?.toUpperCase() === 'DELIVERY' &&
      !pedido.fechaCotizacionDelivery
    ) {
      return false;
    }

    return true;
  }

  // =========================================
  // ACTUALIZAR ESTADO DEL PEDIDO
  // =========================================

  cambiarEstado(
    pedido: PedidoResponse,
    nuevoEstado: string
  ): void {

    if (!this.accesoAdministrativo) {
      return;
    }

    if (
      pedido.estado.toUpperCase() === nuevoEstado.toUpperCase() ||
      this.actualizandoId !== null
    ) {
      return;
    }

    if (!this.puedeCambiarEstado(pedido, nuevoEstado)) {

      alert(
        `No puedes cambiar el pedido de ${pedido.estado} a ${nuevoEstado}. ` +
        'Verifica el flujo de estados permitido.'
      );

      return;
    }

    const confirmar = window.confirm(
      `¿Deseas cambiar el estado del pedido #${pedido.idPedido} a ${nuevoEstado}?`
    );

    if (!confirmar) {
      return;
    }

    this.actualizandoId = pedido.idPedido;

    this.pedidoService.actualizarEstado(
      pedido.idPedido,
      nuevoEstado
    ).subscribe({

      next: respuesta => {

        Object.assign(pedido, respuesta);

        if (
          this.pedidoSeleccionado?.idPedido === pedido.idPedido
        ) {
          this.pedidoSeleccionado = pedido;

          this.cargarHistorial(pedido.idPedido);
        }

        this.aplicarFiltros();

        this.actualizandoId = null;

        alert(
          `El pedido #${pedido.idPedido} ahora está ${respuesta.estado}.`
        );
      },

      error: error => {

        console.error('Error al actualizar pedido:', error);

        this.actualizandoId = null;

        alert(
          error.error?.mensaje ||
          error.error?.message ||
          'No se pudo actualizar el estado del pedido.'
        );
      }
    });
  }

  // =========================================
  // ABRIR DETALLES DEL PEDIDO
  // =========================================

  abrirDetalles(pedido: PedidoResponse): void {

    this.pedidoSeleccionado = pedido;

    this.detallesPedido = [];
    this.historialPedido = [];

    this.errorDetalles = '';
    this.errorHistorial = '';
    this.errorCotizacion = '';
    this.mensajeCotizacion = '';

    this.zonaDelivery =
      (pedido.zonaDelivery as
        'CERCANO' | 'LEJANO' | 'MUY_LEJANO') ||
      'CERCANO';

    this.costoDelivery =
      pedido.fechaCotizacionDelivery
        ? Number(pedido.costoDelivery)
        : null;

    this.mostrarModalDetalles = true;

    this.cargarDetalles(pedido.idPedido);

    this.cargarHistorial(pedido.idPedido);
  }

  // =========================================
  // CARGAR DETALLES DEL PEDIDO
  // =========================================

  cargarDetalles(idPedido: number): void {

    this.cargandoDetalles = true;
    this.errorDetalles = '';

    this.pedidoService.obtenerDetalles(idPedido).subscribe({

      next: respuesta => {

        this.detallesPedido = respuesta ?? [];

        this.cargandoDetalles = false;
      },

      error: error => {

        console.error(
          'Error al obtener detalles del pedido:',
          error
        );

        this.errorDetalles =
          error.status === 403
            ? 'No tienes permiso para consultar los detalles de este pedido.'
            : 'No se pudieron cargar los productos del pedido.';

        this.cargandoDetalles = false;
      }
    });
  }

  // =========================================
  // CARGAR HISTORIAL DE ESTADOS
  // =========================================

  cargarHistorial(idPedido: number): void {

    this.cargandoHistorial = true;
    this.errorHistorial = '';

    this.pedidoService.obtenerHistorial(idPedido).subscribe({

      next: respuesta => {

        this.historialPedido = respuesta ?? [];

        this.cargandoHistorial = false;
      },

      error: error => {

        console.error(
          'Error al obtener historial del pedido:',
          error
        );

        this.errorHistorial =
          error.status === 403
            ? 'No tienes permiso para consultar el historial de este pedido.'
            : 'No se pudo cargar el historial de estados.';

        this.cargandoHistorial = false;
      }
    });
  }

  // =========================================
  // GUARDAR COTIZACIÓN DELIVERY
  // =========================================

  guardarCotizacionDelivery(): void {

    // Solo administrador y personal pueden cotizar.
    if (!this.accesoAdministrativo) {
      return;
    }

    const pedido = this.pedidoSeleccionado;

    if (!pedido) {
      return;
    }

    if (pedido.tipoEntrega?.toUpperCase() !== 'DELIVERY') {
      return;
    }

    if (pedido.estado.toUpperCase() !== 'PENDIENTE') {

      this.errorCotizacion =
        'Solo se puede cotizar un pedido pendiente.';

      return;
    }

    // Validar costo.
    if (
      this.costoDelivery === null ||
      !Number.isFinite(Number(this.costoDelivery)) ||
      Number(this.costoDelivery) < 0
    ) {
      this.errorCotizacion =
        'Ingresa un costo de delivery válido.';

      return;
    }

    // Validar zona.
    const zonasPermitidas = [
      'CERCANO',
      'LEJANO',
      'MUY_LEJANO'
    ];

    if (!zonasPermitidas.includes(this.zonaDelivery)) {

      this.errorCotizacion =
        'Selecciona una zona de delivery válida.';

      return;
    }

    const datos: CotizacionDeliveryRequest = {
      zonaDelivery: this.zonaDelivery,
      costoDelivery: Number(this.costoDelivery)
    };

    this.actualizandoDeliveryId = pedido.idPedido;

    this.errorCotizacion = '';
    this.mensajeCotizacion = '';

    this.pedidoService.cotizarDelivery(
      pedido.idPedido,
      datos
    ).subscribe({

      next: respuesta => {

        Object.assign(pedido, respuesta);

        this.pedidoSeleccionado = pedido;

        this.costoDelivery =
          Number(respuesta.costoDelivery);

        this.zonaDelivery =
          (respuesta.zonaDelivery as
            'CERCANO' | 'LEJANO' | 'MUY_LEJANO') ||
          this.zonaDelivery;

        this.actualizandoDeliveryId = null;

        this.mensajeCotizacion =
          'Cotización de delivery guardada correctamente.';

        this.aplicarFiltros();
      },

      error: error => {

        console.error(
          'Error al cotizar delivery:',
          error
        );

        this.actualizandoDeliveryId = null;

        this.errorCotizacion =
          error.error?.mensaje ||
          error.error?.message ||
          'No se pudo guardar la cotización del delivery.';
      }
    });
  }

  // =========================================
  // CERRAR DETALLES
  // =========================================

  cerrarDetalles(): void {

    this.mostrarModalDetalles = false;

    this.pedidoSeleccionado = null;

    this.detallesPedido = [];
    this.historialPedido = [];

    this.errorDetalles = '';
    this.errorHistorial = '';
    this.errorCotizacion = '';
    this.mensajeCotizacion = '';

    this.cargandoDetalles = false;
    this.cargandoHistorial = false;
  }

  // =========================================
  // SUBTOTAL DE PRODUCTOS
  // =========================================

  get subtotalProductos(): number {

    return this.detallesPedido.reduce(
      (total, detalle) =>
        total + Number(detalle.subtotal),
      0
    );
  }

  // =========================================
  // TOTAL DE PEDIDOS
  // =========================================

  get totalPedidos(): number {
    return this.pedidos.length;
  }

  // =========================================
  // PEDIDOS PENDIENTES
  // =========================================

  get pendientes(): number {

    return this.pedidos.filter(
      p => p.estado === 'PENDIENTE'
    ).length;
  }

  // =========================================
  // PEDIDOS CONFIRMADOS
  // =========================================

  get confirmados(): number {

    return this.pedidos.filter(
      p => p.estado === 'CONFIRMADO'
    ).length;
  }

  // =========================================
  // PEDIDOS EN PREPARACIÓN
  // =========================================

  get preparando(): number {

    return this.pedidos.filter(
      p => p.estado === 'PREPARANDO'
    ).length;
  }

  // =========================================
  // PEDIDOS LISTOS
  // =========================================

  get listos(): number {

    return this.pedidos.filter(
      p => p.estado === 'LISTO'
    ).length;
  }

  // =========================================
  // PEDIDOS ENTREGADOS
  // =========================================

  get entregados(): number {

    return this.pedidos.filter(
      p => p.estado === 'ENTREGADO'
    ).length;
  }

  // =========================================
  // FORMATEAR FECHA
  // =========================================

  formatoFecha(fecha: string | null): string {

    if (!fecha) {
      return 'No disponible';
    }

    const fechaConvertida = new Date(fecha);

    if (Number.isNaN(fechaConvertida.getTime())) {
      return 'No disponible';
    }

    return fechaConvertida.toLocaleString('es-PE', {
      dateStyle: 'short',
      timeStyle: 'short'
    });
  }

}
