import { pool } from "../../connections/db";


export class EnviosRepository {
  async obtenerEnvioPorId(envioId: number) {
    const [rows]: any = await pool.query('SELECT * FROM envios WHERE id = ?', [envioId]);
    return rows[0] ?? null;
  }

  async recalcularPorcentajePorEnvio(envioId: number) {
    const [rTotal]: any = await pool.query(
      'SELECT COUNT(*) AS total FROM productos_cientificos_envio WHERE envio_id = ?',
      [envioId]
    );
    const total = rTotal[0].total || 0;
    if (total === 0) {
      await pool.query('UPDATE envios SET porcentaje_progreso = 0, actualizado_en = NOW() WHERE id = ?', [envioId]);
      return 0;
    }
    const [rConDoc]: any = await pool.query(
      'SELECT COUNT(*) AS con_doc FROM productos_cientificos_envio WHERE envio_id = ? AND documento_evidencia_id IS NOT NULL',
      [envioId]
    );
    const conDoc = rConDoc[0].con_doc || 0;
    const porcentaje = Math.round((conDoc / total) * 100);
    await pool.query('UPDATE envios SET porcentaje_progreso = ?, actualizado_en = NOW() WHERE id = ?', [porcentaje, envioId]);
    return porcentaje;
  }

    async usuario(usuarioId: number) {
    const [rows]: any = await pool.query(
        `SELECT u.nombre, u.apellido
        FROM envios e
        JOIN usuarios u ON e.usuario_id = u.id
        WHERE u.id = ?`,
        [usuarioId]
    );
    return rows[0] ?? null;
    }

      async actualizarEstado(envioId: number, nuevoEstado: string){
        await pool.query('UPDATE envios SET estado = ?, actualizado_en = NOW() WHERE id = ?', [nuevoEstado, envioId]);
      }
}