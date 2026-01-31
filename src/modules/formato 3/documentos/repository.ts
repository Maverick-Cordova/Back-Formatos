import { PoolConnection } from 'mysql2/promise';

export class DocumentosRepository {
  async crear(
    conn: PoolConnection,
    data: {
      envio_id: number;
      subido_por: number;
      tipo_documento: string;
      ruta: string;
      nombre_original: string;
      mime: string;
      size: number;
    }
  ): Promise<number> {
    const [res]: any = await conn.query(
      `INSERT INTO documentos
       (envio_id, subido_por, tipo_documento, ruta_almacenamiento, nombre_original, mime_type, tamano_bytes)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        data.envio_id,
        data.subido_por,
        data.tipo_documento,
        data.ruta,
        data.nombre_original,
        data.mime,
        data.size
      ]
    );

    return res.insertId;
  }
}
