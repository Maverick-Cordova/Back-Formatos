
import { Request, Response } from "express";
import { validationResult } from "express-validator";
import { DocumentosComponent } from "./component";

const service = new DocumentosComponent();

export class DocumentosController {
      static async documentoPendientePorRol(req: Request, res: Response) {
        try {
          const envioId = Number(req.params.envioId);
          const rol = req.params.rol;
          const { pool } = require('../../connections/db');
          const [rows]: any = await pool.query(
            `SELECT ef.*, d.ruta_almacenamiento, d.nombre_original, d.tipo_documento
             FROM envios_firmas ef
             LEFT JOIN documentos d ON d.id = ef.documento_id
             WHERE ef.envio_id = ? AND ef.destinatario_firma_rol = ? AND ef.estado_firma = 'pendiente'`,
            [envioId, rol]
          );
          if (rows.length === 0) {
            return res.status(404).json({ mensaje: 'No hay documento pendiente para este rol' });
          }
          return res.json({ documento: rows[0] });
        } catch (err: any) {
          console.error('Error al obtener documento pendiente por rol:', err);
          return res.status(500).json({ mensaje: err.message || 'Error interno' });
        }
      }
    static async firmantesPendientes(req: Request, res: Response) {
      try {
        const envioId = Number(req.params.id);
        const { pool } = require('../../connections/db');
        const [rows]: any = await pool.query(
          'SELECT destinatario_firma_rol, destinatario_firma_id FROM envios_firmas WHERE envio_id = ? AND estado_firma = ?',
          [envioId, 'pendiente']
        );
        return res.json({ pendientes: rows });
      } catch (err: any) {
        console.error('Error al obtener firmantes pendientes:', err);
        return res.status(500).json({ mensaje: err.message || 'Error interno' });
      }
    }
  static async subirFirmado(req: Request, res: Response) {
    try {
      const errores = validationResult(req);
      if (!errores.isEmpty()) {
        return res.status(400).json({ errores: errores.array() });
      }

      const envioId = Number(req.body.envio_id);
      const productoId = req.body.producto_id ? Number(req.body.producto_id) : null;
      const usuarioId = (req as any).usuario?.sub || req.body.subido_por;

      if (!req.file) return res.status(400).json({ mensaje: 'Archivo (archivo) es requerido' });

      const result = await service.subirDocumentoFirmado(envioId, productoId, usuarioId, req.file);
      return res.json({ mensaje: 'Documento firmado subido', ...result });
    } catch (err: any) {
      console.error('Error subir firmado:', err);
      return res.status(500).json({ mensaje: err.message || 'Error interno' });
    }
  }

  static async enviarAFirma(req: Request, res: Response) {
    const envioId = Number(req.params.id);
    const usuario = req.usuario; // viene del token
    const { destinatarios } = req.body; 

    if (!Array.isArray(destinatarios) || destinatarios.length === 0) {
      return res.status(400).json({ mensaje: 'Debe enviar al menos un destinatario' });
    }

    await service.enviarAFirma(envioId, usuario, destinatarios);

    return res.json({ mensaje: 'Envío enviado a firma' });
  }
  static async devolverEnvio(req: Request, res: Response) {
    try {
      const envioId = Number(req.params.id);
      const { observacion } = req.body;
      await service.devolverEnvio(envioId, observacion || '');
      return res.json({ mensaje: 'Envío devuelto para corrección' });
    } catch (err: any) {
      console.error('Error al devolver envío:', err);
      return res.status(500).json({ mensaje: err.message || 'Error interno' });
    }
  }
}