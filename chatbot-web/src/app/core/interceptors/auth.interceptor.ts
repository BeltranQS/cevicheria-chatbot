import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';

import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {

  const authService = inject(AuthService);
  const token = authService.obtenerToken();

  // Solicitudes públicas que no requieren JWT.
  const esPublica =
    req.url.includes('/api/auth/login') ||
    req.url.includes('/api/auth/registro') ||
    req.url.includes('/api/chatbot/');

  if (!token || esPublica) {
    return next(req);
  }

  // Agregar JWT a las solicitudes protegidas.
  const solicitudConToken = req.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`
    }
  });

  return next(solicitudConToken);
};