import { json } from 'express';
import { UsuariosService } from './component';

const servicio = new UsuariosService();

export class UsuariosController {

   async registrar(req: any, res: any) {
    try {
      await servicio.registrarUsuario(req.body);
      res.status(201).json({ mensaje: 'Usuario creado' });
    } catch (err) {
      const error = err as Error;
      res.status(500).json({ mensaje: 'Error al crear usuario', error: error.message });
    }
  }

   async total(req: any, res: any) {
    try {
      const total = await servicio.obtenerTotalUsuarios();
      res.json({ total });
    } catch (err) {
      const error = err as Error;
      res.status(500).json({ mensaje: 'Error al obtener total de usuarios', error: error.message });
    }
  }

   async obtenerPlantilla(req: any, res: any){
    try {
     const data = await servicio.obtenerPlantilla();
      res.json({data});
    } catch (error) {
       console.error("error en obtener plantilla")
    }
  }

  async insertEnvioUsuario(req: any, res: any){
    try {
      await servicio.insertEnvioUsuario(req.body);
      res.status(201).json({mensaje: 'se ingreso los datos del usuario en el envio'});
    } catch (err) {
      const error = err as Error;
      res.status(500).json({ mensaje: 'Error al ingreso los datos del usuario en el envio', error: error.message });
    }
  }
}