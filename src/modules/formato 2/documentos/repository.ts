const { pool } = require('../../config/db');

class DocumentosRepository {
  async crearDocumento({ envio_id, subido_por, tipo_documento, ruta_almacenamiento, nombre_original, mime_type, tamano_bytes }) {
    const [res] = await pool.query(
      `INSERT INTO documentos
       (envio_id, subido_por, tipo_documento, ruta_almacenamiento, nombre_original, mime_type, tamano_bytes)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [envio_id, subido_por, tipo_documento, ruta_almacenamiento, nombre_original, mime_type, tamano_bytes]
    );
    // @ts-ignore
    return res.insertId;
  }
}

module.exports = { DocumentosRepository };
