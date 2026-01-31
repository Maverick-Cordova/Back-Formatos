
import { pool } from '../../connections/db';

export class DashboardRepository {
	async obtenerResumenDocente(usuarioId: number) {
		// consulta unica por docente, agrupando por envío
		const [rows]: any = await pool.query(`
			SELECT
				e.id AS envio_id,
				e.plantilla_id,
				e.estado,
				e.porcentaje_progreso,
				SUM(CASE WHEN p.documento_evidencia_id IS NULL THEN 1 ELSE 0 END) AS pendientes,
				SUM(CASE WHEN p.documento_evidencia_id IS NOT NULL THEN 1 ELSE 0 END) AS finalizados,
				ROUND(AVG(COALESCE(p.porcentaje_avance_ciclo_vigente,0))) AS porcentaje_promedio
			FROM envios e
			LEFT JOIN productos_cientificos_envio p ON p.envio_id = e.id
			WHERE e.usuario_id = ?
			GROUP BY e.id
		`, [usuarioId]);
		return rows;
	}

		async obtenerResumenGeneralGestor(semestreId?: number) {
			// s=olo usuarios con plantilla asignada en el semestre
			const filtroSemestre = semestreId ? 'WHERE e.semestre_id = ?' : '';
			const params = semestreId ? [semestreId] : [];
			const [rows]: any = await pool.query(`
				SELECT
					u.id AS usuario_id,
					CONCAT(u.nombre,' ',u.apellido) AS nombre,
					u.correo,
					u.rol_id,
					r.nombre AS rol,
					e.id AS envio_id,
					e.plantilla_id,
					pl.nombre AS nombre_plantilla,
					e.fecha_limite,
					e.estado,
					e.porcentaje_progreso,
					CASE WHEN e.id IS NULL THEN 'no_asignado'
							 WHEN e.estado = 'pendiente' THEN 'pendiente'
							 WHEN e.estado = 'finalizado' THEN 'finalizado'
							 ELSE e.estado END AS estado_envio,
					SUM(CASE WHEN p.documento_evidencia_id IS NULL THEN 1 ELSE 0 END) AS pendientes_productos,
					SUM(CASE WHEN p.documento_evidencia_id IS NOT NULL THEN 1 ELSE 0 END) AS productos_con_evidencia,
					SUM(CASE WHEN d_p.tipo_documento = 'documento_firmado' THEN 1 ELSE 0 END) AS productos_firmados,
					ROUND(AVG(COALESCE(p.porcentaje_avance_ciclo_vigente,0))) AS porcentaje_productos,
					SUM(CASE WHEN c.documento_evidencia_id IS NULL THEN 1 ELSE 0 END) AS pendientes_capacitaciones,
					SUM(CASE WHEN c.documento_evidencia_id IS NOT NULL THEN 1 ELSE 0 END) AS capacitaciones_con_evidencia,
					SUM(CASE WHEN d_c.tipo_documento = 'documento_firmado' THEN 1 ELSE 0 END) AS capacitaciones_firmadas,
					ROUND(AVG(COALESCE(c.porcentaje_certificado,0))) AS porcentaje_capacitaciones
				FROM usuarios u
				LEFT JOIN roles r ON u.rol_id = r.id
				LEFT JOIN envios e ON e.usuario_id = u.id ${filtroSemestre}
				LEFT JOIN plantillas pl ON e.plantilla_id = pl.id
				LEFT JOIN productos_cientificos_envio p ON p.envio_id = e.id
				LEFT JOIN documentos d_p ON d_p.id = p.documento_evidencia_id
				LEFT JOIN capacitaciones_envio c ON c.envio_id = e.id
				LEFT JOIN documentos d_c ON d_c.id = c.documento_evidencia_id
				GROUP BY u.id, e.id, e.plantilla_id, pl.nombre, e.fecha_limite, e.estado, e.porcentaje_progreso
				HAVING e.id IS NOT NULL
				ORDER BY u.id DESC, e.id DESC
			`, params);
			return rows;
		}
}
