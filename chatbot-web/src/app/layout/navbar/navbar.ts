
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss'
})
export class NavbarComponent {

  usuario$: AuthService['usuario$'];

  // Control del menú móvil
  menuAbierto = false;

  // Control del menú del usuario
  usuarioMenuAbierto = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {
    this.usuario$ = this.authService.usuario$;
  }

  // Abrir y cerrar menú móvil
  toggleMenu(): void {
    this.menuAbierto = !this.menuAbierto;
    this.usuarioMenuAbierto = false;
  }

  // Cerrar menú móvil
  cerrarMenu(): void {
    this.menuAbierto = false;
    this.usuarioMenuAbierto = false;
  }

  // Abrir y cerrar opciones del usuario
  toggleUsuarioMenu(): void {
    this.usuarioMenuAbierto = !this.usuarioMenuAbierto;
  }

  // Cerrar sesión
  cerrarSesion(): void {

    const confirmar = window.confirm(
      '¿Estás seguro de que deseas cerrar sesión?'
    );

    if (confirmar) {
      this.authService.cerrarSesion();
      this.cerrarMenu();
      this.router.navigate(['/']);
    }
  }

  // Mostrar nombre del rol
  obtenerNombreRol(rol: string): string {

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
}
