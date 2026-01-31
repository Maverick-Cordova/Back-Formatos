import { Request, Response } from 'express';
const expressValidator = require('express-validator');
const { validationResult } = expressValidator;
import { ProductosService } from './component';

const service = new ProductosService();

export class ProductosController {

  static async crear(req: Request, res: Response) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errores: errors.array() });
      }

      const payload = req.body;
      const usuarioId = Number((req as any).usuario.sub);

      payload.link = payload.link?.trim();

      const id = await service.crearProducto(payload, usuarioId);
      res.status(201).json({ mensaje: 'Producto creado', id });

    } catch (err: any) {
      if (err.erroresValidacion) {
        return res.status(400).json({ errores: err.erroresValidacion });
      }
      console.error(err);
      res.status(500).json({ mensaje: 'Error interno' });
    }
  }

  static async listar(req: Request, res: Response) {
    const envioId = Number(req.params.envioId);
    const data = await service.listarPorEnvio(envioId);
    res.json(data);
  }
}
