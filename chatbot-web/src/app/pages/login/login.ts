
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';
import { LoginRequest } from '../../core/models/auth.model';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink
  ],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class Login {

  // =============================================
  // DATOS DEL FORMULARIO
  // =============================================

  datos: LoginRequest = {
    correo: '',
    password: ''
  };

  // =============================================
  // ESTADOS DEL COMPONENTE
  // =============================================

  cargando = false;
  mostrarPassword = false;
  mensajeError = '';

  // =============================================
  // CONSTRUCTOR
  // =============================================

  constructor(
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  // =============================================
  // INICIAR SESIÓN
  // =============================================

  iniciarSesion(): void {

    this.mensajeError = '';

    if (this.cargando) {
      return;
    }

    const correo = this.datos.correo.trim().toLowerCase();
    const password = this.datos.password;

    if (!correo || !password) {
      this.mensajeError =
        'Ingresa tu correo electrónico y contraseña.';
      return;
    }

    const expresionCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!expresionCorreo.test(correo)) {
      this.mensajeError =
        'Ingresa un correo electrónico válido.';
      return;
    }

    this.cargando = true;

    this.authService.iniciarSesion({
      correo,
      password
    }).subscribe({

      next: (respuesta) => {

        this.cargando = false;

        switch (respuesta.rol) {

          case 'CLIENTE': {

            // Solo aceptar la ruta de confirmación prevista
            // para el flujo de compra.
            const returnUrl =
              this.route.snapshot.queryParamMap.get('returnUrl');

            if (returnUrl === '/confirmar-pedido') {
              this.router.navigate(['/confirmar-pedido']);
            } else {
              this.router.navigate(['/menu']);
            }

            break;
          }

          case 'ADMINISTRADOR':
          case 'PERSONAL':

            this.router.navigate(['/pedidos']);
            break;

          default:

            this.authService.cerrarSesion();

            this.mensajeError =
              'El rol del usuario no es válido.';
            break;
        }
      },

      error: (error) => {

        this.cargando = false;

        if (error.status === 401) {

          this.mensajeError =
            'Correo o contraseña incorrectos.';

        } else if (error.status === 403) {

          this.mensajeError =
            'Tu cuenta está deshabilitada o no tiene permisos.';

        } else if (error.status === 0) {

          this.mensajeError =
            'No se pudo conectar con el servidor. Verifica que el backend esté funcionando.';

        } else {

          this.mensajeError =
            error.error?.detail ||
            error.error?.message ||
            'Ocurrió un error al iniciar sesión. Intenta nuevamente.';
        }
      }
    });
  }

  // =============================================
  // MOSTRAR U OCULTAR CONTRASEÑA
  // =============================================

  alternarPassword(): void {
    this.mostrarPassword = !this.mostrarPassword;
  }

}
