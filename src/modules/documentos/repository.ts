import { pool } from "../../connections/db";

export class DocumentosRepository {
  async crearDocumento(payload: {
    envio_id: number;
    subido_por: number;
    tipo_documento: string;
    ruta_almacenamiento: string;
    nombre_original: string;
    mime_type: string;
    tamano_bytes: number;
  }) {
    const [res]: any = await pool.query(
      `INSERT INTO documentos
       (envio_id, subido_por, tipo_documento, ruta_almacenamiento, nombre_original, mime_type, tamano_bytes)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        payload.envio_id,
        payload.subido_por,
        payload.tipo_documento,
        payload.ruta_almacenamiento,
        payload.nombre_original,
        payload.mime_type,
        payload.tamano_bytes
      ]
    );
    return res.insertId;
  }

      async devolverEnvio(envioId: number, observacion: string) {
    await pool.query("UPDATE envios SET estado = ?, observaciones = CONCAT(IFNULL(observaciones, ''), '\nDEVUELTO: ', ?) , actualizado_en = NOW() WHERE id = ?", ['devuelto', observacion, envioId]);
  }

  async obtenerDocumentoPorId(documentoId: number) {
    const [rows]: any = await pool.query('SELECT * FROM documentos WHERE id = ?', [documentoId]);
    return rows[0] ?? null;
  }
}