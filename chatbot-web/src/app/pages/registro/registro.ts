
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';
import { RegistroClienteRequest } from '../../core/models/auth.model';

@Component({
  selector: 'app-registro',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './registro.html',
  styleUrl: './registro.scss'
})
export class Registro {

  datos: RegistroClienteRequest = {
    nombre: '',
    telefono: '',
    correo: '',
    password: ''
  };

  confirmarPassword = '';
  cargando = false;
  mostrarPassword = false;
  mensajeError = '';
  mensajeExito = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  registrarCliente(): void {

    this.mensajeError = '';
    this.mensajeExito = '';

    this.datos.nombre = this.datos.nombre.trim();
    this.datos.telefono = this.datos.telefono.trim();
    this.datos.correo = this.datos.correo.trim().toLowerCase();

    if (
      !this.datos.nombre ||
      !this.datos.telefono ||
      !this.datos.correo ||
      !this.datos.password
    ) {
      this.mensajeError = 'Completa todos los campos.';
      return;
    }

    if (!/^9[0-9]{8}$/.test(this.datos.telefono)) {
      this.mensajeError =
        'Ingresa un teléfono válido de 9 dígitos que comience con 9.';
      return;
    }

    if (this.datos.password.length < 8) {
      this.mensajeError =
        'La contraseña debe tener al menos 8 caracteres.';
      return;
    }

    if (this.datos.password !== this.confirmarPassword) {
      this.mensajeError = 'Las contraseñas no coinciden.';
      return;
    }

    this.cargando = true;

    this.authService.registrarCliente(this.datos).subscribe({
      next: () => {
        this.cargando = false;

        // El backend registra exclusivamente el rol CLIENTE.
        // AuthService guarda la sesión y el token JWT.

        this.mensajeExito = '¡Tu cuenta fue creada correctamente!';

        this.router.navigate(['/menu']);
      },
      error: (error) => {
        this.cargando = false;

        if (error.status === 409) {
          this.mensajeError =
            error.error?.detail ||
            error.error?.message ||
            'El correo o teléfono ya se encuentra registrado.';
        } else if (error.status === 400) {
          this.mensajeError =
            error.error?.detail ||
            error.error?.message ||
            'Verifica los datos ingresados.';
        } else {
          this.mensajeError =
            error.error?.detail ||
            error.error?.message ||
            'No se pudo completar el registro. Intenta nuevamente.';
        }
      }
    });
  }
}
