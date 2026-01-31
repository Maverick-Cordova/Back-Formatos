import type { CapacitacionEntity } from '../../entities/capacitacion.entity';
import { Formato3Repository } from './repository';
import { DocumentosRepository } from '../formato 3/documentos/repository';
import { pool } from '../../connections/db';
import fs from 'fs';

const repo = new Formato3Repository();
const docRepo = new DocumentosRepository();
//IMPORTANTE ALGUNAS COSAS TENGO QUE MOVER AL REPOSITORY COMO LOS SCRIPS NO OLVIDAR HACER ESO EN UN FUTURO - BUENO SI HAY TIEMPO SE HACE ES NOTA
class Formato3Service {

  async crearCapacitacion(
    cap: CapacitacionEntity,
    idUsuarioSolicitante: number
  ): Promise<number> {

    const errores: string[] = [];

    if (!cap.envio_id) errores.push('envio_id es requerido');
    if (!cap.tipo_capacitacion) errores.push('tipo_capacitacion es requerido');
    if (!cap.opcion_capacitacion) errores.push('opcion_capacitacion es requerido');

    if (cap.tipo_capacitacion === 'otros' && (!cap.detalle_otros || cap.detalle_otros.trim() === '')) {
      errores.push('detalle_otros es requerido cuando tipo_capacitacion = "otros"');
    }

    // validar porcentaje según opción
    // opciones: 'inscrito_cursando', 'certificado_vicerrectorado', 'certificado_universidad' esta nota son las opciones no olvidar o pregunta a Joel
    if (cap.opcion_capacitacion === 'inscrito_cursando') {
      if (cap.porcentaje_certificado != null) {
        errores.push('No debe enviar porcentaje_certificado cuando opcion = inscrito_cursando');
      }
    // } else {
    //   // para las otras opciones, porcentaje_certificado es requerido y 0..100
    //   if (cap.porcentaje_certificado == null) {
    //     errores.push('porcentaje_certificado es requerido para la opción seleccionada');
    //   } else {
    //     const pct = Number(cap.porcentaje_certificado);
    //     if (Number.isNaN(pct) || pct < 0 || pct > 100) {
    //       errores.push('porcentaje_certificado debe ser número entre 0 y 100');
    //     } else {
    //       cap.porcentaje_certificado = pct;
    //     }
    //   }
    }

    if (errores.length) {
      const err: any = new Error('Error validación');
      err.erroresValidacion = errores;
      throw err;
    }

    const envioInfo = await repo.obtenerEnvioPropietario(cap.envio_id);
    if (!envioInfo) {
      throw new Error('El envío especificado no existe');
    }


    const [urows]: any = await pool.query('SELECT rol_id FROM usuarios WHERE id = ?', [idUsuarioSolicitante]);
    const rolFila = urows[0];
    const rolId = rolFila ? rolFila.rol_id : null;
    const ES_ADMIN_O_GESTOR = rolId === 1 || rolId === 2; // ajusta según tus ids de rol
    const ES_DUENO = envioInfo.usuario_id === idUsuarioSolicitante;

    if (!ES_DUENO && !ES_ADMIN_O_GESTOR) {
      const err: any = new Error('No autorizado para crear/cargar en este envío');
      err.erroresValidacion = ['No autorizado'];
      throw err;
    }

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      // guarda el link como documento en la tabla documentos
      const documentoId = await docRepo.crear(conn, {
        envio_id: cap.envio_id,
        subido_por: idUsuarioSolicitante,
        tipo_documento: 'evidencia',
        ruta: cap.link,
        nombre_original: cap.link,
        mime: 'url',
        size: 0
      });
      cap.documento_evidencia_id = documentoId;

      const nuevoId = await repo.crear(conn, cap);

      await conn.query('UPDATE envios SET estado = ?, actualizado_en = NOW() WHERE id = ?', ['enviado_gestor', cap.envio_id]);

      await conn.commit();
      return nuevoId;

    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  }

  async listarPorEnvio(envioId: number) {
    return repo.listarPorEnvio(envioId);
  }

  async obtenerNombreDocentePorEnvio(envioId: number) {
    return repo.obtenerNombreDocentePorEnvio(envioId);
  }

    async obtenerNombreDocentePorUsuario(usuarioId: number) {
      return repo.obtenerNombreDocentePorUsuario(usuarioId);
    }
}

export { Formato3Service };
