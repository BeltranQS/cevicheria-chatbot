
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export type RolAdministrativo = 'PERSONAL' | 'ADMINISTRADOR';

export interface UsuarioAdmin {
  idUsuario: number;
  nombre: string;
  correo: string;
  rol: string;
  estado: boolean;
  fechaRegistro: string;
}

export interface CrearUsuarioRequest {
  nombre: string;
  correo: string;
  password: string;
  rol: RolAdministrativo;
}

@Injectable({
  providedIn: 'root'
})
export class UsuarioApiService {

  private readonly API_URL = 'http://localhost:8080/api/usuarios';

  constructor(private http: HttpClient) {}

  listarUsuarios(): Observable<UsuarioAdmin[]> {
    return this.http.get<UsuarioAdmin[]>(this.API_URL);
  }

  crearUsuario(
    datos: CrearUsuarioRequest
  ): Observable<UsuarioAdmin> {
    return this.http.post<UsuarioAdmin>(this.API_URL, datos);
  }

  cambiarEstado(
    idUsuario: number,
    estado: boolean
  ): Observable<UsuarioAdmin> {
    return this.http.patch<UsuarioAdmin>(
      `${this.API_URL}/${idUsuario}/estado`,
      { estado }
    );
  }
}
