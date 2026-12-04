
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';

import {
  LoginRequest,
  RegistroClienteRequest,
  LoginResponse,
  UsuarioAutenticado,
  RolUsuario
} from '../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly API_URL = 'http://localhost:8080/api/auth';

  private readonly TOKEN_KEY = 'token';
  private readonly USUARIO_KEY = 'usuario';

  private usuarioSubject = new BehaviorSubject<UsuarioAutenticado | null>(
    this.obtenerUsuarioGuardado()
  );

  usuario$ = this.usuarioSubject.asObservable();

  constructor(private http: HttpClient) {}

  // =============================================
  // INICIAR SESIÓN
  // POST /api/auth/login
  // =============================================

  iniciarSesion(datos: LoginRequest): Observable<LoginResponse> {

    return this.http.post<LoginResponse>(
      `${this.API_URL}/login`,
      datos
    ).pipe(
      tap(respuesta => this.guardarSesion(respuesta))
    );
  }

  // =============================================
  // REGISTRAR CLIENTE
  // POST /api/auth/registro
  // =============================================

  registrarCliente(
    datos: RegistroClienteRequest
  ): Observable<LoginResponse> {

    return this.http.post<LoginResponse>(
      `${this.API_URL}/registro`,
      datos
    ).pipe(
      tap(respuesta => this.guardarSesion(respuesta))
    );
  }

  // =============================================
  // GUARDAR SESIÓN Y TOKEN JWT
  // =============================================

  private guardarSesion(respuesta: LoginResponse): void {

    const usuario: UsuarioAutenticado = {
      idUsuario: respuesta.idUsuario,
      idCliente: respuesta.idCliente,
      nombre: respuesta.nombre,
      correo: respuesta.correo,
      rol: respuesta.rol
    };

    localStorage.setItem(
      this.TOKEN_KEY,
      respuesta.token
    );

    localStorage.setItem(
      this.USUARIO_KEY,
      JSON.stringify(usuario)
    );

    this.usuarioSubject.next(usuario);
  }

  // =============================================
  // OBTENER TOKEN JWT
  // =============================================

  obtenerToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  // =============================================
  // OBTENER USUARIO ACTUAL
  // =============================================

  obtenerUsuario(): UsuarioAutenticado | null {
    return this.usuarioSubject.value;
  }

  // =============================================
  // RECUPERAR SESIÓN GUARDADA
  // =============================================

  private obtenerUsuarioGuardado(): UsuarioAutenticado | null {

    const usuarioGuardado = localStorage.getItem(this.USUARIO_KEY);

    if (!usuarioGuardado) {
      return null;
    }

    try {
      return JSON.parse(usuarioGuardado) as UsuarioAutenticado;
    } catch {
      localStorage.removeItem(this.USUARIO_KEY);
      localStorage.removeItem(this.TOKEN_KEY);
      return null;
    }
  }

  // =============================================
  // VERIFICAR SI EXISTE UNA SESIÓN
  // =============================================

  estaAutenticado(): boolean {
    return !!this.obtenerToken() && !!this.obtenerUsuario();
  }

  // =============================================
  // VERIFICAR ROL DEL USUARIO
  // =============================================

  tieneRol(rol: RolUsuario): boolean {

    const usuario = this.obtenerUsuario();

    return usuario?.rol === rol;
  }

  // =============================================
  // CERRAR SESIÓN
  // =============================================

  cerrarSesion(): void {

    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USUARIO_KEY);

    this.usuarioSubject.next(null);
  }
}
