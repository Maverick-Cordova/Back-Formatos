import { Request } from 'express';

// Puedes ajustar los campos según tu modelo real de usuario
export interface UsuarioToken {
  id: number;
  usuario: string;
  correo: string;
  nombre: string;
  apellido: string;
  rol_id: number;
  rol: string;
}

declare module 'express-serve-static-core' {
  interface Request {
    usuario?: UsuarioToken;
  }
}
