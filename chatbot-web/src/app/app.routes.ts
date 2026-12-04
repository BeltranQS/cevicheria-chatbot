
import { Routes } from '@angular/router';

// =============================================
// COMPONENTES PRINCIPALES
// =============================================

import { Inicio } from './pages/inicio/inicio';
import { Menu } from './pages/menu/menu';
import { Carrito } from './pages/carrito/carrito';
import { Pedidos } from './pages/pedidos/pedidos';
import { Clientes } from './pages/clientes/clientes';

// =============================================
// GUARDS DE AUTENTICACIÓN Y ROLES
// =============================================

import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [

  // =============================================
  // 1. PÁGINAS PÚBLICAS
  // =============================================

  {
    path: '',
    component: Inicio
  },

  {
    path: 'menu',
    component: Menu
  },

  {
    path: 'carrito',
    component: Carrito
  },

{
  path: 'productos',
  canActivate: [roleGuard],
  data: {
    roles: ['ADMINISTRADOR']
  },
  loadComponent: () =>
    import('./pages/productos/productos')
      .then(m => m.Productos)
},
  // =============================================
  // 2. AUTENTICACIÓN
  // =============================================

  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login')
        .then(m => m.Login)
  },

  {
    path: 'registro',
    loadComponent: () =>
      import('./pages/registro/registro')
        .then(m => m.Registro)
  },

  // =============================================
  // 3. CONFIRMACIÓN DE PEDIDO
  // ACCESO EXCLUSIVO PARA CLIENTES
  // =============================================

  {
    path: 'confirmar-pedido',
    canActivate: [roleGuard],
    data: {
      roles: ['CLIENTE']
    },
    loadComponent: () =>
      import('./pages/confirmar-pedido/confirmar-pedido')
        .then(m => m.ConfirmarPedido)
  },

  {
    path: 'pedido-confirmado',
    canActivate: [roleGuard],
    data: {
      roles: ['CLIENTE']
    },
    loadComponent: () =>
      import('./pages/pedido-confirmado/pedido-confirmado')
        .then(m => m.PedidoConfirmado)
  },

  // =============================================
  // 4. MIS PEDIDOS
  // ACCESO EXCLUSIVO PARA CLIENTES
  // =============================================

  {
    path: 'mis-pedidos',
    canActivate: [roleGuard],
    data: {
      roles: ['CLIENTE']
    },
    component: Pedidos
  },

  // =============================================
  // 5. GESTIÓN DE PEDIDOS
  // ADMINISTRADOR Y PERSONAL
  // =============================================

  {
    path: 'pedidos',
    canActivate: [roleGuard],
    data: {
      roles: ['ADMINISTRADOR', 'PERSONAL']
    },
    component: Pedidos
  },

  // =============================================
  // 6. GESTIÓN DE CLIENTES
  // ADMINISTRADOR Y PERSONAL
  // =============================================

  {
    path: 'clientes',
    canActivate: [roleGuard],
    data: {
      roles: ['ADMINISTRADOR', 'PERSONAL']
    },
    component: Clientes
  },

  // =============================================
  // 7. GESTIÓN DE USUARIOS
  // ACCESO EXCLUSIVO PARA ADMINISTRADORES
  // =============================================

  {
    path: 'usuarios',
    canActivate: [roleGuard],
    data: {
      roles: ['ADMINISTRADOR']
    },
    loadComponent: () =>
      import('./pages/usuarios/usuarios')
        .then(m => m.Usuarios)
  },

  // =============================================
  // 8. RUTA NO ENCONTRADA
  // =============================================

  {
    path: '**',
    redirectTo: ''
  }

];
