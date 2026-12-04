
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// =========================================
// RESPUESTA DEL PEDIDO
// =========================================

export interface PedidoResponse {
  idPedido: number;
  idCliente: number | null;

  nombreCliente: string | null;
  telefonoCliente: string | null;
  correoCliente: string | null;

  idConversacion: number | null;
  idUsuario: number | null;

  fechaPedido: string;
  fechaConfirmacion: string | null;
  fechaCotizacionDelivery: string | null;

  tipoEntrega: string;
  direccionEntrega: string | null;

  zonaDelivery: string | null;
  costoDelivery: number;
  total: number;

  estado: string;
  observacion?: string | null;
}

// =========================================
// DETALLE DEL PEDIDO
// =========================================

export interface DetallePedido {
  idDetalle: number;
  idPedido: number;
  idProducto: number;
  nombreProducto: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
  observacion: string | null;
}

// =========================================
// HISTORIAL DE ESTADOS
// =========================================

export interface HistorialEstadoPedido {
  idHistorial: number;
  idPedido: number;
  estadoAnterior: string | null;
  estadoNuevo: string;
  fechaCambio: string;
  idUsuario: number | null;
  usuarioAccion: string | null;
  observacion: string | null;
}

// =========================================
// SOLICITUD DE DETALLE
// =========================================

export interface DetallePedidoRequest {
  idProducto: number;
  cantidad: number;
  observacion?: string | null;
}

// =========================================
// SOLICITUD DE REGISTRO DE PEDIDO
// =========================================

export interface PedidoRequest {
  nombre: string;
  telefono: string;
  correo?: string | null;

  tipoEntrega: string;
  direccionEntrega?: string | null;
  observacion?: string | null;

  detalles: DetallePedidoRequest[];
}

// =========================================
// SOLICITUD DE COTIZACIÓN DELIVERY
// =========================================

export interface CotizacionDeliveryRequest {
  zonaDelivery: 'CERCANO' | 'LEJANO' | 'MUY_LEJANO';
  costoDelivery: number;
}

// =========================================
// SERVICIO DE PEDIDOS
// =========================================

@Injectable({
  providedIn: 'root'
})
export class PedidoApiService {

  private readonly apiUrl =
    'http://localhost:8080/api/pedidos';

  constructor(
    private http: HttpClient
  ) {}

  // =========================================
  // REGISTRAR PEDIDO
  // POST /api/pedidos/registrar
  // =========================================

  registrarPedido(
    datos: PedidoRequest
  ): Observable<PedidoResponse> {

    return this.http.post<PedidoResponse>(
      `${this.apiUrl}/registrar`,
      datos
    );
  }

  // =========================================
  // LISTAR TODOS LOS PEDIDOS
  // ADMINISTRADOR Y PERSONAL
  // GET /api/pedidos
  // =========================================

  listarPedidos(): Observable<PedidoResponse[]> {

    return this.http.get<PedidoResponse[]>(
      this.apiUrl
    );
  }

  // =========================================
  // LISTAR PEDIDOS DEL CLIENTE AUTENTICADO
  // GET /api/pedidos/mis-pedidos
  // =========================================

  listarMisPedidos(): Observable<PedidoResponse[]> {

    return this.http.get<PedidoResponse[]>(
      `${this.apiUrl}/mis-pedidos`
    );
  }

  // =========================================
  // OBTENER UN PEDIDO
  // GET /api/pedidos/{id}
  // =========================================

  obtenerPedido(
    idPedido: number
  ): Observable<PedidoResponse> {

    return this.http.get<PedidoResponse>(
      `${this.apiUrl}/${idPedido}`
    );
  }

  // =========================================
  // OBTENER DETALLES DEL PEDIDO
  // GET /api/pedidos/{id}/detalles
  // =========================================

  obtenerDetalles(
    idPedido: number
  ): Observable<DetallePedido[]> {

    return this.http.get<DetallePedido[]>(
      `${this.apiUrl}/${idPedido}/detalles`
    );
  }

  // =========================================
  // OBTENER HISTORIAL DEL PEDIDO
  // GET /api/pedidos/{id}/historial
  // =========================================

  obtenerHistorial(
    idPedido: number
  ): Observable<HistorialEstadoPedido[]> {

    return this.http.get<HistorialEstadoPedido[]>(
      `${this.apiUrl}/${idPedido}/historial`
    );
  }

  // =========================================
  // ACTUALIZAR ESTADO DEL PEDIDO
  // PUT /api/pedidos/{id}/estado
  // ADMINISTRADOR Y PERSONAL
  // =========================================

  actualizarEstado(
    idPedido: number,
    estado: string
  ): Observable<PedidoResponse> {

    return this.http.put<PedidoResponse>(
      `${this.apiUrl}/${idPedido}/estado`,
      { estado }
    );
  }

  // =========================================
  // COTIZAR DELIVERY
  // PUT /api/pedidos/{id}/delivery
  // ADMINISTRADOR Y PERSONAL
  // =========================================

  cotizarDelivery(
    idPedido: number,
    datos: CotizacionDeliveryRequest
  ): Observable<PedidoResponse> {

    return this.http.put<PedidoResponse>(
      `${this.apiUrl}/${idPedido}/delivery`,
      datos
    );
  }
}
