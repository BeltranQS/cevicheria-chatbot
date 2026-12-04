
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '../services/auth.service';
import { RolUsuario } from '../models/auth.model';

export const roleGuard: CanActivateFn = (route) => {

  const authService = inject(AuthService);
  const router = inject(Router);

  // Obtener los roles permitidos para la ruta.
  const rolesPermitidos =
    route.data['roles'] as RolUsuario[] | undefined;

  // Verificar si existe una sesión.
  if (!authService.estaAutenticado()) {
    return router.createUrlTree(['/login']);
  }

  // Obtener usuario autenticado.
  const usuario = authService.obtenerUsuario();

  if (!usuario) {
    authService.cerrarSesion();
    return router.createUrlTree(['/login']);
  }

  // Verificar permisos.
  if (
    rolesPermitidos &&
    rolesPermitidos.includes(usuario.rol)
  ) {
    return true;
  }

  // Redirección según el rol.
  switch (usuario.rol) {

    case 'CLIENTE':
      return router.createUrlTree(['/menu']);

    case 'ADMINISTRADOR':
    case 'PERSONAL':
      return router.createUrlTree(['/pedidos']);

    default:
      authService.cerrarSesion();
      return router.createUrlTree(['/login']);
  }
};
