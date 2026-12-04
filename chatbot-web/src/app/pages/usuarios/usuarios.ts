
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  UsuarioApiService,
  UsuarioAdmin,
  CrearUsuarioRequest
} from '../../services/usuario-api.service';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './usuarios.html',
  styleUrl: './usuarios.scss'
})
export class Usuarios implements OnInit {

  // ==========================================
  // VARIABLES
  // ==========================================

  usuarios: UsuarioAdmin[] = [];

  datos: CrearUsuarioRequest = {
    nombre: '',
    correo: '',
    password: '',
    rol: 'PERSONAL'
  };

  cargando = false;
  guardando = false;
  mostrarFormulario = false;

  mensajeError = '';
  mensajeExito = '';

  constructor(
    private usuarioApi: UsuarioApiService
  ) {}

  // ==========================================
  // INICIALIZACIÓN
  // ==========================================

  ngOnInit(): void {
    this.listarUsuarios();
  }

  // ==========================================
  // CONTADORES DEL RESUMEN
  // ==========================================

  get cantidadAdministradores(): number {
    return this.usuarios.filter(
      u => u.rol === 'ADMINISTRADOR'
    ).length;
  }

  get cantidadPersonal(): number {
    return this.usuarios.filter(
      u => u.rol === 'PERSONAL'
    ).length;
  }

  get cantidadClientes(): number {
    return this.usuarios.filter(
      u => u.rol === 'CLIENTE'
    ).length;
  }

  // ==========================================
  // LISTAR USUARIOS
  // ==========================================

  listarUsuarios(): void {

    this.cargando = true;
    this.mensajeError = '';

    this.usuarioApi.listarUsuarios().subscribe({

      next: (respuesta) => {
        this.usuarios = respuesta;
        this.cargando = false;
      },

      error: (error) => {
        this.cargando = false;

        if (error.status === 403) {
          this.mensajeError =
            'No tienes permisos para consultar los usuarios.';
        } else {
          this.mensajeError =
            'No se pudo cargar la lista de usuarios.';
        }
      }
    });
  }

  // ==========================================
  // ABRIR FORMULARIO
  // ==========================================

  abrirFormulario(): void {
    this.limpiarFormulario();
    this.mensajeError = '';
    this.mensajeExito = '';
    this.mostrarFormulario = true;
  }

  // ==========================================
  // CERRAR FORMULARIO
  // ==========================================

  cerrarFormulario(): void {
    this.mostrarFormulario = false;
    this.limpiarFormulario();
  }

  // ==========================================
  // CREAR USUARIO
  // ==========================================

  crearUsuario(): void {

    this.mensajeError = '';
    this.mensajeExito = '';

    // Evitar envíos duplicados
    if (this.guardando) {
      return;
    }

    // Limpiar espacios
    this.datos.nombre = this.datos.nombre.trim();
    this.datos.correo = this.datos.correo.trim().toLowerCase();

    // Validar campos
    if (
      !this.datos.nombre ||
      !this.datos.correo ||
      !this.datos.password
    ) {
      this.mensajeError = 'Completa todos los campos.';
      return;
    }

    // Validar nombre
    if (this.datos.nombre.length > 120) {
      this.mensajeError =
        'El nombre no puede superar los 120 caracteres.';
      return;
    }

    // Validar correo
    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.datos.correo)
    ) {
      this.mensajeError = 'Ingresa un correo electrónico válido.';
      return;
    }

    if (this.datos.correo.length > 150) {
      this.mensajeError =
        'El correo no puede superar los 150 caracteres.';
      return;
    }

    // Validar contraseña
    const longitudPassword =
      new TextEncoder().encode(this.datos.password).length;

    if (
      this.datos.password.length < 8 ||
      longitudPassword > 72
    ) {
      this.mensajeError =
        'La contraseña debe tener al menos 8 caracteres y no superar 72 bytes.';
      return;
    }

    // Validar roles permitidos
    if (
      this.datos.rol !== 'PERSONAL' &&
      this.datos.rol !== 'ADMINISTRADOR'
    ) {
      this.mensajeError = 'Selecciona un rol válido.';
      return;
    }

    this.guardando = true;

    this.usuarioApi.crearUsuario(this.datos).subscribe({

      next: (respuesta) => {

        this.guardando = false;

        this.mensajeExito =
          `El usuario ${respuesta.nombre} fue creado correctamente.`;

        this.mostrarFormulario = false;

        this.limpiarFormulario();

        this.listarUsuarios();
      },

      error: (error) => {

        this.guardando = false;

        if (error.status === 409) {
          this.mensajeError =
            'El correo electrónico ya está registrado.';

        } else if (error.status === 403) {
          this.mensajeError =
            'No tienes autorización para crear usuarios.';

        } else if (error.status === 400) {
          this.mensajeError =
            error.error?.detail ||
            'Verifica los datos ingresados.';

        } else {
          this.mensajeError =
            error.error?.detail ||
            'Ocurrió un error al crear el usuario.';
        }
      }
    });
  }

  // ==========================================
  // ACTIVAR / DESACTIVAR USUARIO
  // ==========================================

  cambiarEstado(usuario: UsuarioAdmin): void {

    const nuevoEstado = !usuario.estado;

    const accion = nuevoEstado
      ? 'activar'
      : 'desactivar';

    const confirmar = window.confirm(
      `¿Estás seguro de que deseas ${accion} a ${usuario.nombre}?`
    );

    if (!confirmar) {
      return;
    }

    this.mensajeError = '';
    this.mensajeExito = '';

    this.usuarioApi.cambiarEstado(
      usuario.idUsuario,
      nuevoEstado
    ).subscribe({

      next: () => {

        this.mensajeExito =
          `El usuario fue ${nuevoEstado ? 'activado' : 'desactivado'} correctamente.`;

        this.listarUsuarios();
      },

      error: (error) => {

        this.mensajeError =
          error.error?.detail ||
          'No se pudo cambiar el estado del usuario.';
      }
    });
  }

  // ==========================================
  // LIMPIAR FORMULARIO
  // ==========================================

  limpiarFormulario(): void {

    this.datos = {
      nombre: '',
      correo: '',
      password: '',
      rol: 'PERSONAL'
    };
  }

  // ==========================================
  // NOMBRE DEL ROL
  // ==========================================

  nombreRol(rol: string): string {

    switch (rol) {

      case 'ADMINISTRADOR':
        return 'Administrador';

      case 'PERSONAL':
        return 'Personal';

      case 'CLIENTE':
        return 'Cliente';

      default:
        return rol;
    }
  }

  // ==========================================
  // FORMATEAR FECHA
  // ==========================================

  formatearFecha(fecha: string): string {

    if (!fecha) {
      return 'No disponible';
    }

    const fechaConvertida = new Date(fecha);

    if (isNaN(fechaConvertida.getTime())) {
      return 'No disponible';
    }

    return fechaConvertida.toLocaleString('es-PE', {
      dateStyle: 'short',
      timeStyle: 'short'
    });
  }
}
