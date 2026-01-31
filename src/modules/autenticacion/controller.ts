
import bcrypt from 'bcrypt';
import AutenticacionRepository from './repository';
import AutenticacionService from './service';
import type { Request, Response } from 'express';

const repo = new AutenticacionRepository();
const servicio = new AutenticacionService();

class AutenticacionController {
  static async iniciarSesion(req: Request, res: Response) {
    try {
      const { correo, contrasena } = req.body;
      if (!correo || !contrasena) {
        return res.status(400).json({ mensaje: 'Correo y contraseña son requeridos' });
      }

      const usuario = await repo.obtenerUsuarioPorCorreo(correo);
      if (!usuario) return res.status(401).json({ mensaje: 'Credenciales inválidas' });

      const coincide = await bcrypt.compare(contrasena, usuario.contraseña_hash);
      if (!coincide) return res.status(401).json({ mensaje: 'Credenciales inválidas' });

      const payload = {
        sub: usuario.id,
        correo: usuario.correo,
        nombre: usuario.nombre,
        apellido: usuario.apellido,
        rol_id: usuario.rol_id,
        rol: usuario.rol
      };

      const token = servicio.crearToken(payload);

      return res.json({
        token,
        usuario: {
          id: usuario.id,
          usuario: usuario.usuario,
          correo: usuario.correo,
          nombre: usuario.nombre,
          apellido: usuario.apellido,
          rol_id: usuario.rol_id,
          rol: usuario.rol

        }
      });
    } catch (err) {
      console.error('Error iniciar-sesion:', err);
      return res.status(500).json({ mensaje: 'Error interno del servidor' });
    }
  }
}

export default AutenticacionController;
