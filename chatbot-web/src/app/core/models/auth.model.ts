
// =============================================
// MODELOS DE AUTENTICACIÓN
// Proyecto: Sabor Marino
// =============================================

// Roles disponibles en el sistema
export type RolUsuario =
  | 'ADMINISTRADOR'
  | 'PERSONAL'
  | 'CLIENTE';

// =============================================
// DATOS PARA INICIAR SESIÓN
// POST /api/auth/login
// =============================================

export interface LoginRequest {
  correo: string;
  password: string;
}

// =============================================
// DATOS PARA REGISTRAR UN CLIENTE
// POST /api/auth/registro
// =============================================

export interface RegistroClienteRequest {
  nombre: string;
  telefono: string;
  correo: string;
  password: string;
}

// =============================================
// RESPUESTA DEL SERVIDOR AL AUTENTICARSE
// =============================================

export interface LoginResponse {
  token: string;
  tipoToken: string;

  idUsuario: number;
  idCliente: number | null;

  nombre: string;
  correo: string;

  rol: RolUsuario;
}

// =============================================
// INFORMACIÓN DEL USUARIO AUTENTICADO
// =============================================

export interface UsuarioAutenticado {
  idUsuario: number;
  idCliente: number | null;

  nombre: string;
  correo: string;

  rol: RolUsuario;
}
