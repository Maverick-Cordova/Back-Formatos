// @ts-nocheck
// src/modules/formato3/formato3.controller.ts
// @ts-ignore
import * as expressValidator from 'express-validator';
import { Formato3Service } from './component';

const servicio = new Formato3Service();

export class Formato3Controller {
   static async crear(req: any, res: any) {
    try {
      const errores = expressValidator.validationResult(req);
      if (!errores.isEmpty()) {
        return res.status(400).json({ mensaje: 'Error de validación', errores: errores.array().map((e:any) => e.msg) });
      }

      const payload = req.body;
      if (payload.porcentaje_certificado !== undefined && payload.porcentaje_certificado !== null) {
        payload.porcentaje_certificado = Number(payload.porcentaje_certificado);
      }

      payload.link = payload.link?.trim();

      const idUsuario = Number(req.usuario?.sub);
      const nuevoId = await servicio.crearCapacitacion(payload, idUsuario);
      return res.status(201).json({ mensaje: 'Capacitación registrada', id: nuevoId });
    } catch (err: any) {
      console.error('Error crear capacitacion:', err);
      if (err['erroresValidacion']) {
        return res.status(400).json({ mensaje: 'Error de validación', errores: err['erroresValidacion'] });
      }
      return res.status(500).json({ mensaje: 'Error interno', detalle: err.message ?? null });
    }
  }

  static async listarPorEnvio(req: any, res: any) {
    try {
      const envioId = Number(req.params.envioId);
      if (isNaN(envioId)) return res.status(400).json({ mensaje: 'envioId inválido' });
      const filas = await servicio.listarPorEnvio(envioId);
      return res.json(filas);
    } catch (err) {
      console.error('Error listar capacitaciones:', err);
      return res.status(500).json({ mensaje: 'Error interno' });
    }
  }
  static async obtenerNombreDocentePorEnvio(req: any, res: any) {
    try {
      const envioId = Number(req.params.envioId);
      if (isNaN(envioId)) return res.status(400).json({ mensaje: 'envioId inválido' });
      const docente = await servicio.obtenerNombreDocentePorEnvio(envioId);
      if (!docente) return res.status(404).json({ mensaje: 'No se encontró el docente para este envío' });
      // docente: { nombre, apellido, semestre: { codigo, fecha_inicio, fecha_fin } }
      return res.json(docente);
    } catch (err) {
      console.error('Error obtener docente por envio:', err);
      return res.status(500).json({ mensaje: 'Error interno' });
    }
  }

    static async obtenerNombreDocentePorUsuario(req: any, res: any) {
      try {
        const usuarioId = Number(req.params.usuarioId);
        if (isNaN(usuarioId)) return res.status(400).json({ mensaje: 'usuarioId inválido' });
        const docente = await servicio.obtenerNombreDocentePorUsuario(usuarioId);
        if (!docente) return res.status(404).json({ mensaje: 'No se encontró el docente para este usuario' });
        // docente: { nombre, apellido, semestre: { codigo, fecha_inicio, fecha_fin } }
        return res.json(docente);
      } catch (err) {
        console.error('Error obtener docente por usuario:', err);
        return res.status(500).json({ mensaje: 'Error interno' });
      }
    }
}