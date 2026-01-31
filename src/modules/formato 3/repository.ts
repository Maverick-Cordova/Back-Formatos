import type { CapacitacionEntity } from '../../entities/capacitacion.entity';
import { PoolConnection } from 'mysql2/promise';
import { pool } from '../../connections/db';

export class Formato3Repository {

  async crear(conn: PoolConnection, cap: CapacitacionEntity): Promise<number> {
    const [res]: any = await conn.query(
      `INSERT INTO capacitaciones_envio
       (
        envio_id, 
        tipo_capacitacion, 
        detalle_otros, 
        opcion_capacitacion, 
        documento_evidencia_id, 
        observaciones
       )
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        cap.envio_id,
        cap.tipo_capacitacion,
        cap.detalle_otros ?? null,
        cap.opcion_capacitacion,
        cap.documento_evidencia_id ?? null,
        cap.observaciones ?? null
      ]
    );

    return res.insertId;
  }

  async listarPorEnvio(envioId: number): Promise<any[]> {
    const [rows]: any = await pool.query(
      `SELECT * FROM capacitaciones_envio 
       WHERE envio_id = ? 
       ORDER BY creado_en DESC`,
      [envioId]
    );
    return rows;

  }

  async obtenerNombreDocentePorEnvio(envioId: number): Promise<{ nombre: string, apellido: string, semestre: { codigo: string, fecha_inicio: string, fecha_fin: string } } | null> {
    const [rows]: any = await pool.query(
      `SELECT u.nombre, u.apellido, s.codigo as semestre_codigo, s.fecha_inicio as semestre_inicio, s.fecha_fin as semestre_fin
       FROM envios e
       JOIN usuarios u ON e.usuario_id = u.id
       JOIN semestres s ON e.semestre_id = s.id
       WHERE e.id = ?`,
      [envioId]
    );
    if (!rows[0]) return null;
    return {
      nombre: rows[0].nombre,
      apellido: rows[0].apellido,
      semestre: {
        codigo: rows[0].semestre_codigo,
        fecha_inicio: rows[0].semestre_inicio,
        fecha_fin: rows[0].semestre_fin
      }
    };
  }

    async obtenerNombreDocentePorUsuario(usuarioId: number): Promise<{ nombre: string, apellido: string, semestre: { codigo: string, fecha_inicio: string, fecha_fin: string } } | null> {
      const [rows]: any = await pool.query(
        `SELECT u.nombre, u.apellido, s.codigo as semestre_codigo, s.fecha_inicio as semestre_inicio, s.fecha_fin as semestre_fin
         FROM envios e
         JOIN usuarios u ON e.usuario_id = u.id
         JOIN semestres s ON e.semestre_id = s.id
         WHERE u.id = ?
         ORDER BY e.id DESC
         LIMIT 1`,
        [usuarioId]
      );
      if (!rows[0]) return null;
      return {
        nombre: rows[0].nombre,
        apellido: rows[0].apellido,
        semestre: {
          codigo: rows[0].semestre_codigo,
          fecha_inicio: rows[0].semestre_inicio,
          fecha_fin: rows[0].semestre_fin
        }
      };
    }

  async obtenerEnvioPropietario(envioId: number): Promise<{ usuario_id: number } | null> {
    const [rows]: any = await pool.query(
      'SELECT usuario_id FROM envios WHERE id = ?',
      [envioId]
    );
    return rows[0] ?? null;
  }

  


  
}
