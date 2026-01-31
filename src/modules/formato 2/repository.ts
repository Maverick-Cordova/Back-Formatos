import { pool } from '../../connections/db';
import { ProductoCientifico } from '../../entities/productos-cientificos';

export class ProductosRepository {

  async crearProducto(producto: ProductoCientifico): Promise<number> {
    const [result]: any = await pool.query(
      `INSERT INTO productos_cientificos_envio
       (envio_id, tipo_producto, detalle_producto,
        cantidad_ciclo_vigente, porcentaje_avance_ciclo_vigente,
        cantidad_ciclo_anterior, porcentaje_avance_ciclo_anterior,
        fecha_planificada_entrega, tiempo_estimado_dias,
        observaciones, documento_evidencia_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        producto.envio_id,
        producto.tipo_producto,
        producto.detalle_producto ?? null,
        producto.cantidad_ciclo_vigente ?? null,
        producto.porcentaje_avance_ciclo_vigente ?? null,
        producto.cantidad_ciclo_anterior ?? null,
        producto.porcentaje_avance_ciclo_anterior ?? null,
        producto.fecha_planificada_entrega ?? null,
        producto.tiempo_estimado_dias ?? null,
        producto.observaciones ?? null,
        producto.documento_evidencia_id ?? null
      ]
    );

    return result.insertId;
  }

  async obtenerEnvioPropietario(envioId: number) {
    const [rows]: any = await pool.query(
      'SELECT usuario_id FROM envios WHERE id = ?',
      [envioId]
    );
    return rows[0] ?? null;
  }

  async listarPorEnvio(envioId: number) {
    const [rows] = await pool.query(
      'SELECT * FROM productos_cientificos_envio WHERE envio_id = ?',
      [envioId]
    );
    return rows;
  }
}
