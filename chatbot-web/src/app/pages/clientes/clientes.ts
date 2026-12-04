
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  ClienteApiService,
  Cliente,
  ClienteActualizar
} from '../../services/cliente-api.service';

import {
  PedidoApiService,
  DetallePedido
} from '../../services/pedido-api.service';

// =============================================
// INTERFAZ: PEDIDOS DEL CLIENTE
// =============================================

interface PedidoCliente {
  idPedido: number;
  fechaPedido: string;
  fechaConfirmacion: string | null;
  tipoEntrega: string;
  direccionEntrega: string | null;
  costoDelivery: number;
  total: number;
  estado: string;
  observacion?: string | null;
}

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './clientes.html',
  styleUrl: './clientes.scss'
})
export class Clientes implements OnInit {

  // =========================================
  // 1. LISTADO DE CLIENTES
  // =========================================

  clientes: Cliente[] = [];
  clientesFiltrados: Cliente[] = [];

  buscando = '';

  cargando = false;
  error = '';

  // =========================================
  // 2. DETALLES DEL CLIENTE
  // =========================================

  mostrarModal = false;

  clienteSeleccionado: Cliente | null = null;

  cargandoCliente = false;
  errorCliente = '';

  // =========================================
  // 3. HISTORIAL DE PEDIDOS
  // =========================================

  historialPedidos: PedidoCliente[] = [];

  cargandoHistorial = false;
  errorHistorial = '';

  // =========================================
  // 4. EDICIÓN DE CLIENTES
  // =========================================

  mostrarModalEdicion = false;

  guardandoCliente = false;

  errorEdicion = '';
  mensajeEdicion = '';

  clienteEditando: Cliente | null = null;

  formularioEdicion: ClienteActualizar = {
    nombre: '',
    telefono: '',
    correo: null
  };

  // =========================================
  // 5. DETALLE DE UN PEDIDO
  // =========================================

  mostrarDetallePedido = false;

  pedidoSeleccionado: PedidoCliente | null = null;

  detallesPedido: DetallePedido[] = [];

  cargandoDetallesPedido = false;

  errorDetallesPedido = '';

  // =========================================
  // CONSTRUCTOR
  // =========================================

  constructor(
    private clienteService: ClienteApiService,
    private pedidoService: PedidoApiService
  ) {}

  ngOnInit(): void {
    this.listarClientes();
  }

  // =========================================
  // 6. LISTAR CLIENTES
  // =========================================

  listarClientes(): void {

    this.cargando = true;
    this.error = '';

    this.clienteService.listarClientes().subscribe({

      next: (respuesta) => {

        this.clientes = respuesta;

        this.aplicarFiltros();

        this.cargando = false;
      },

      error: (error) => {

        console.error('Error al listar clientes:', error);

        this.error = 'No se pudieron cargar los clientes.';

        this.cargando = false;
      }
    });
  }

  // =========================================
  // 7. BUSCAR Y FILTRAR CLIENTES
  // =========================================

  aplicarFiltros(): void {

    const texto = this.buscando.trim().toLowerCase();

    this.clientesFiltrados = this.clientes.filter(cliente => {

      const coincideNombre =
        (cliente.nombre ?? '').toLowerCase().includes(texto);

      const coincideTelefono =
        (cliente.telefono ?? '').includes(texto);

      const coincideCorreo =
        (cliente.correo ?? '').toLowerCase().includes(texto);

      const coincideId =
        cliente.idCliente.toString().includes(texto);

      return coincideNombre ||
        coincideTelefono ||
        coincideCorreo ||
        coincideId;
    });
  }

  // =========================================
  // 8. ABRIR FICHA DEL CLIENTE
  // =========================================

  abrirDetalles(cliente: Cliente): void {

    this.clienteSeleccionado = cliente;

    this.mostrarModal = true;

    this.cargandoCliente = true;
    this.cargandoHistorial = true;

    this.errorCliente = '';
    this.errorHistorial = '';

    this.historialPedidos = [];

    // Consultar datos actualizados del cliente
    this.clienteService.obtenerCliente(
      cliente.idCliente
    ).subscribe({

      next: (respuesta) => {

        this.clienteSeleccionado = respuesta;

        this.cargandoCliente = false;
      },

      error: (error) => {

        console.error('Error al consultar cliente:', error);

        this.errorCliente =
          'No se pudieron actualizar los datos del cliente.';

        this.cargandoCliente = false;
      }
    });

    // Consultar historial de pedidos
    this.clienteService.obtenerHistorialPedidos(
      cliente.idCliente
    ).subscribe({

      next: (respuesta) => {

        this.historialPedidos = respuesta;

        this.cargandoHistorial = false;
      },

      error: (error) => {

        console.error('Error al consultar historial:', error);

        this.errorHistorial =
          'No se pudo cargar el historial de pedidos.';

        this.cargandoHistorial = false;
      }
    });
  }

  // =========================================
  // 9. CERRAR FICHA DEL CLIENTE
  // =========================================

  cerrarDetalles(): void {

    this.mostrarModal = false;

    this.clienteSeleccionado = null;

    this.historialPedidos = [];

    this.errorCliente = '';
    this.errorHistorial = '';

    this.cargandoCliente = false;
    this.cargandoHistorial = false;

    this.cerrarDetallePedido();
  }

  // =========================================
  // 10. ABRIR FORMULARIO DE EDICIÓN
  // =========================================

  abrirEdicion(cliente: Cliente): void {

    this.clienteEditando = cliente;

    this.formularioEdicion = {
      nombre: cliente.nombre,
      telefono: cliente.telefono,
      correo: cliente.correo ?? ''
    };

    this.errorEdicion = '';
    this.mensajeEdicion = '';

    this.mostrarModalEdicion = true;
  }

  // =========================================
  // 11. CERRAR FORMULARIO DE EDICIÓN
  // =========================================

  cerrarEdicion(): void {

    if (this.guardandoCliente) {
      return;
    }

    this.mostrarModalEdicion = false;

    this.clienteEditando = null;

    this.errorEdicion = '';
    this.mensajeEdicion = '';
  }

  // =========================================
  // 12. GUARDAR CAMBIOS DEL CLIENTE
  // =========================================

  guardarCambiosCliente(): void {

    if (!this.clienteEditando || this.guardandoCliente) {
      return;
    }

    const nombre = this.formularioEdicion.nombre.trim();
    const telefono = this.formularioEdicion.telefono.trim();
    const correo = this.formularioEdicion.correo?.trim() || null;

    if (nombre.length < 3) {

      this.errorEdicion =
        'El nombre debe tener al menos 3 caracteres.';

      return;
    }

    if (!/^9[0-9]{8}$/.test(telefono)) {

      this.errorEdicion =
        'El teléfono debe tener 9 dígitos y comenzar con 9.';

      return;
    }

    if (
      correo &&
      !/^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(correo)
    ) {

      this.errorEdicion =
        'Ingresa un correo electrónico válido.';

      return;
    }

    const datos: ClienteActualizar = {
      nombre,
      telefono,
      correo
    };

    this.guardandoCliente = true;
    this.errorEdicion = '';

    this.clienteService.actualizarCliente(
      this.clienteEditando.idCliente,
      datos
    ).subscribe({

      next: (respuesta) => {

        this.clientes = this.clientes.map(cliente =>
          cliente.idCliente === respuesta.idCliente
            ? respuesta
            : cliente
        );

        if (
          this.clienteSeleccionado?.idCliente === respuesta.idCliente
        ) {
          this.clienteSeleccionado = respuesta;
        }

        this.clienteEditando = respuesta;

        this.aplicarFiltros();

        this.guardandoCliente = false;

        this.mostrarModalEdicion = false;

        this.mensajeEdicion =
          'Los datos del cliente se actualizaron correctamente.';

        setTimeout(() => {
          this.mensajeEdicion = '';
        }, 4000);
      },

      error: (error) => {

        console.error('Error al actualizar cliente:', error);

        this.guardandoCliente = false;

        this.errorEdicion =
          error.error?.mensaje ||
          'No se pudieron guardar los cambios del cliente.';
      }
    });
  }

  // =========================================
  // 13. CONSULTAR DETALLE DEL PEDIDO
  // =========================================

  verDetallePedido(pedido: PedidoCliente): void {

    this.pedidoSeleccionado = pedido;

    this.mostrarDetallePedido = true;

    this.detallesPedido = [];

    this.cargandoDetallesPedido = true;

    this.errorDetallesPedido = '';

    this.pedidoService.obtenerDetalles(
      pedido.idPedido
    ).subscribe({

      next: (respuesta) => {

        this.detallesPedido = respuesta;

        this.cargandoDetallesPedido = false;
      },

      error: (error) => {

        console.error(
          'Error al consultar detalle del pedido:',
          error
        );

        this.errorDetallesPedido =
          'No se pudo cargar el detalle del pedido.';

        this.cargandoDetallesPedido = false;
      }
    });
  }

  // =========================================
  // 14. CERRAR DETALLE DEL PEDIDO
  // =========================================

  cerrarDetallePedido(): void {

    this.mostrarDetallePedido = false;

    this.pedidoSeleccionado = null;

    this.detallesPedido = [];

    this.errorDetallesPedido = '';

    this.cargandoDetallesPedido = false;
  }

  // =========================================
  // 15. CONTADORES
  // =========================================

  get totalClientes(): number {
    return this.clientes.length;
  }

  get clientesConCorreo(): number {
    return this.clientes.filter(
      cliente => !!cliente.correo?.trim()
    ).length;
  }

  get clientesSinCorreo(): number {
    return this.clientes.filter(
      cliente => !cliente.correo?.trim()
    ).length;
  }

  get totalPedidosCliente(): number {
    return this.historialPedidos.length;
  }

  get totalGastadoCliente(): number {

    return this.historialPedidos.reduce(
      (total, pedido) => total + Number(pedido.total || 0),
      0
    );
  }

  get subtotalDetallesPedido(): number {

    return this.detallesPedido.reduce(
      (total, detalle) => total + Number(detalle.subtotal || 0),
      0
    );
  }

  // =========================================
  // 16. FORMATEAR FECHA
  // =========================================

  formatoFecha(fecha: string | null): string {

    if (!fecha) {
      return 'No disponible';
    }

    return new Date(fecha).toLocaleString('es-PE', {
      dateStyle: 'short',
      timeStyle: 'short'
    });
  }

}
