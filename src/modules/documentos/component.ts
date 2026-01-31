
import { pool } from "../../connections/db";
import { EnviosRepository } from "../../global/configuracion/envios";
import { ProductosRepository } from "../../global/configuracion/productos";
import { DocumentosRepository } from "../formato 3/documentos/repository";
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();


const documentosRepo = new DocumentosRepository();
const productosRepo = new ProductosRepository();
const enviosRepo = new EnviosRepository();

export class DocumentosComponent {

  async subirDocumentoFirmado(envioId: number, productoId: number | null, subidoPor: number, file: Express.Multer.File) {
    const conn = await (pool as any).getConnection(); 
    try {
      await conn.beginTransaction();

      //  inserta documento
      const [insertRes]: any = await conn.query(
        `INSERT INTO documentos (envio_id, subido_por, tipo_documento, ruta_almacenamiento, nombre_original, mime_type, tamano_bytes)
         VALUES (?, ?, 'documento_firmado', ?, ?, ?, ?)`,
        [envioId, subidoPor, file.path, file.originalname, file.mimetype, file.size]
      );
      const documentoId = insertRes.insertId;

      if (productoId) {
        await conn.query(
          'UPDATE productos_cientificos_envio SET documento_evidencia_id = ? WHERE id = ?',
          [documentoId, productoId]
        );
      }


      const [rTotal]: any = await conn.query(
        'SELECT COUNT(*) AS total FROM productos_cientificos_envio WHERE envio_id = ?',
        [envioId]
      );
      const total = rTotal[0].total || 0;
      let porcentaje = 0;
      if (total > 0) {
        const [rConDoc]: any = await conn.query(
          'SELECT COUNT(*) AS con_doc FROM productos_cientificos_envio WHERE envio_id = ? AND documento_evidencia_id IS NOT NULL',
          [envioId]
        );
        const conDoc = rConDoc[0].con_doc || 0;
        porcentaje = Math.round((conDoc / total) * 100);
      }
      await conn.query('UPDATE envios SET porcentaje_progreso = ?, actualizado_en = NOW(), estado = ? WHERE id = ?', [porcentaje, 'firmado', envioId]);

      //  Enviar correo de notificación esa nota del correo es temporal ya que es de viamatica y tengo que hacer el mio
    await this.enviarCorreoNotificacion(file.originalname, subidoPor, envioId, file.path);
      await conn.commit();
      return { documentoId };
    } catch (err: any) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

 async enviarCorreoNotificacion(nombreArchivo: string, usuarioId: number, envioId: number, rutaArchivo: string) {
    const [envio]: any = await pool.query('SELECT usuario_id FROM envios WHERE id = ?', [envioId]);
    const docenteId = envio[0]?.usuario_id;
    let docenteCorreo = null;
    let docenteNombre = '';
    if (docenteId) {
      const [usuario]: any = await pool.query('SELECT correo, nombre, apellido FROM usuarios WHERE id = ?', [docenteId]);
      docenteCorreo = usuario[0]?.correo;
      docenteNombre = `${usuario[0]?.nombre || ''} ${usuario[0]?.apellido || ''}`;
    }

    const transporter = nodemailer.createTransport({
      host: process.env.MAIL_HOST,
      port: Number(process.env.MAIL_PUERTO),
      auth: {
        user: process.env.MAIL_AUTH_USUARIO,
        pass: process.env.MAIL_AUTH_CONTRASENIA,
      },
      secure: false,
    });

    if (docenteCorreo) {
      const mailOptions = {
        from: process.env.MAIL_EMISOR,
        to: docenteCorreo,
        subject: 'Formato firmado disponible',
        text: `Hola ${docenteNombre},\n\nTu formato firmado (${nombreArchivo}) ya está disponible.\n\nSaludos,\nSistema de Gestión`,
        attachments: [
          {
            filename: nombreArchivo,
            path: rutaArchivo
          }
        ]
      };
      await transporter.sendMail(mailOptions);
      }
  }

    async devolverEnvio(envioId: number, observacion: string) {
    await pool.query("UPDATE envios SET estado = ?, observaciones = CONCAT(IFNULL(observaciones, ''), '\nRECHAZADO: ', ?) , actualizado_en = NOW() WHERE id = ?", ['rechazado', observacion, envioId]);
  }

  async enviarAFirma(envioId: number, usuario: any, destinatarios: Array<{ destinatarioId?: number, destinatarioRol?: string, documentoId?: number }>) {
    const envio = await enviosRepo.obtenerEnvioPorId(envioId);
    if (!envio) throw new Error('Envío no existe');

    if (!['enviado_gestor', 'descargado_para_firma', 'esperando_firmas'].includes(envio.estado)) {
      throw new Error('El envío no está listo para firma');
    }

    for (const dest of destinatarios) {
      await pool.query(
        'INSERT INTO envios_firmas (envio_id, destinatario_firma_rol, destinatario_firma_id, documento_id) VALUES (?, ?, ?, ?)',
        [envioId, dest.destinatarioRol || null, dest.destinatarioId || null, dest.documentoId || null]
      );
    }

    await pool.query(
      'UPDATE envios SET estado = ?, actualizado_en = NOW() WHERE id = ?',
      ['esperando_firmas', envioId]
    );

    // log
    console.log(`Envío ${envioId} enviado a firmas:`, destinatarios);
  }

 async obtenerRolFirmante(envioId: number): Promise<string> {
    const productosRepository = new ProductosRepository();

  const capacitacion = await productosRepository.obtenerPorEnvio(envioId);
  if (capacitacion) {
    if (capacitacion.tipo_capacitacion === 'investigacion') {
      return 'INVESTIGACION';
    }
    if (capacitacion.tipo_capacitacion === 'docencia') {
      return 'DOCENCIA';
    }
  }

  const producto = await productosRepo.obtenerPorEnvio(envioId);
  if (producto) {
    if (producto.tipo_producto === 'articulo') {
      return 'INVESTIGACION';
    }
  }

  return 'GESTOR';
}


}