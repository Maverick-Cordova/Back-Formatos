import { ProductosRepository } from './repository';
import { pool } from '../../connections/db';
import { ProductoCientifico } from '../../entities/productos-cientificos';

type FileInfo = {
  path: string;
  originalname: string;
  mimetype: string;
  size: number;
};

export class ProductosService {
  private repo = new ProductosRepository();

  async crearProducto(
    payload: ProductoCientifico,
    usuarioId: number
  ): Promise<number> {

    const errores: string[] = [];

    if (!payload.envio_id) errores.push('envio_id es requerido');
    if (!payload.tipo_producto) errores.push('tipo_producto es requerido');

    if (
      payload.tipo_producto === 'otros_escritos' &&
      (!payload.detalle_producto || payload.detalle_producto.trim() === '')
    ) {
      errores.push('detalle_producto es obligatorio para otros escritos');
    }

    if (
      payload.porcentaje_avance_ciclo_vigente === undefined &&
      payload.cantidad_ciclo_vigente === undefined
    ) {
      errores.push('Debe indicar cantidad o porcentaje del ciclo vigente');
    }

    if (errores.length > 0) {
      const err: any = new Error('Errores de validación');
      err.erroresValidacion = errores;
      throw err;
    }

    const envio = await this.repo.obtenerEnvioPropietario(payload.envio_id);
    if (!envio) {
      const err: any = new Error('Envío no existe');
      err.erroresValidacion = ['envio_id inválido'];
      throw err;
    }

    const [usuarios]: any = await pool.query(
      'SELECT rol_id FROM usuarios WHERE id = ?',
      [usuarioId]
    );

    const usuario = usuarios[0];
    const esDueno = envio.usuario_id === usuarioId;

    if (!esDueno && usuario.rol_id !== 1 && usuario.rol_id !== 2) {
      const err: any = new Error('No autorizado');
      err.erroresValidacion = ['Permiso denegado'];
      throw err;
    }


   
    let documentoId: number | null = null;
    if (payload.link) {
      const [doc]: any = await pool.query(
        `INSERT INTO documentos
         (envio_id, subido_por, tipo_documento, ruta_almacenamiento,
          nombre_original, mime_type, tamano_bytes)
         VALUES (?, ?, 'evidencia', ?, ?, ?, ?)`,
        [
          payload.envio_id,
          usuarioId,
          payload.link,
          payload.link,
          'url',
          0
        ]
      );
      documentoId = doc.insertId;
    }

    const nuevoId = await this.repo.crearProducto({
      ...payload,
      documento_evidencia_id: documentoId
    });

    return nuevoId;
  }

  listarPorEnvio(envioId: number) {
    return this.repo.listarPorEnvio(envioId);
  }
}
