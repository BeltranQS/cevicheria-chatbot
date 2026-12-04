
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = () => {

  const authService = inject(AuthService);
  const router = inject(Router);

  // Comprobar que exista una sesión válida.
  const autenticado = authService.estaAutenticado();

  if (autenticado) {
    return true;
  }

  // Si no existe sesión, redirigir al login.
  return router.createUrlTree(['/login']);
};
