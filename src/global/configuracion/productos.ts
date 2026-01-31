import { pool } from "../../connections/db";

export class ProductosRepository {
  async asociarDocumento(productoId: number, documentoId: number) {
    const [res]: any = await pool.query(
      'UPDATE productos_cientificos_envio SET documento_evidencia_id = ? WHERE id = ?',
      [documentoId, productoId]
    );
    return res.affectedRows > 0;
  }

  async obtenerPorEnvio(envioId: number) {
    const [rows]: any = await pool.query('SELECT * FROM productos_cientificos_envio WHERE envio_id = ?', [envioId]);
    return rows;
  }
}
