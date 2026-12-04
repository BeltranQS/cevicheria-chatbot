
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

// =============================================
// INTERFAZ: CLIENTE
// =============================================

export interface Cliente {
  idCliente: number;
  nombre: string;
  telefono: string;
  correo: string | null;
  fechaRegistro: string;
}

// =============================================
// INTERFAZ: PERFIL DEL CLIENTE AUTENTICADO
// GET /api/clientes/mi-perfil
// =============================================

export interface ClientePerfil {
  idCliente: number;
  nombre: string;
  telefono: string;
  correo: string | null;
}

// =============================================
// INTERFAZ: DATOS PARA ACTUALIZAR CLIENTE
// =============================================

export interface ClienteActualizar {
  nombre: string;
  telefono: string;
  correo: string | null;
}

// =============================================
// SERVICIO API DE CLIENTES
// =============================================

@Injectable({
  providedIn: 'root'
})
export class ClienteApiService {

  private readonly apiUrl =
    'http://localhost:8080/api/clientes';

  constructor(
    private http: HttpClient
  ) {}

  // =========================================
  // 1. LISTAR CLIENTES
  // GET /api/clientes
  // =========================================

  listarClientes(): Observable<Cliente[]> {

    return this.http.get<Cliente[]>(
      this.apiUrl
    );
  }

  // =========================================
  // 2. BUSCAR CLIENTES
  // GET /api/clientes?buscar=texto
  // =========================================

  buscarClientes(buscar: string): Observable<Cliente[]> {

    const params = new HttpParams()
      .set('buscar', buscar);

    return this.http.get<Cliente[]>(
      this.apiUrl,
      { params }
    );
  }

  // =========================================
  // 3. OBTENER CLIENTE POR ID
  // GET /api/clientes/{id}
  // =========================================

  obtenerCliente(idCliente: number): Observable<Cliente> {

    return this.http.get<Cliente>(
      `${this.apiUrl}/${idCliente}`
    );
  }

  // =========================================
  // 4. OBTENER PERFIL DEL CLIENTE AUTENTICADO
  // GET /api/clientes/mi-perfil
  // =========================================

  obtenerMiPerfil(): Observable<ClientePerfil> {

    return this.http.get<ClientePerfil>(
      `${this.apiUrl}/mi-perfil`
    );
  }

  // =========================================
  // 5. HISTORIAL DE PEDIDOS DEL CLIENTE
  // GET /api/clientes/{id}/pedidos
  // =========================================

  obtenerHistorialPedidos(
    idCliente: number
  ): Observable<any[]> {

    return this.http.get<any[]>(
      `${this.apiUrl}/${idCliente}/pedidos`
    );
  }

  // =========================================
  // 6. ACTUALIZAR CLIENTE
  // PUT /api/clientes/{id}
  // =========================================

  actualizarCliente(
    idCliente: number,
    datos: ClienteActualizar
  ): Observable<Cliente> {

    return this.http.put<Cliente>(
      `${this.apiUrl}/${idCliente}`,
      datos
    );
  }

}
