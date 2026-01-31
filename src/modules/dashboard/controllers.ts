
import { DashboardService } from './component';

const servicio = new DashboardService();

export class DashboardController {
	static async resumenDocente(req: any, res: any) {
		try {
			const usuarioId = Number(req.params.usuarioId);
			if (isNaN(usuarioId)) return res.status(400).json({ mensaje: 'usuarioId inválido' });
			const resumen = await servicio.obtenerResumenDocente(usuarioId);
			return res.json(resumen);
		} catch (err) {
			console.error('Error dashboard resumenDocente:', err);
			return res.status(500).json({ mensaje: 'Error interno' });
		}
	}

    	static async resumenGeneralGestor(req: any, res: any) {
		try {
			const semestreId = req.query.semestreId ? Number(req.query.semestreId) : undefined;
			const resumen = await servicio.obtenerResumenGeneralGestor(semestreId);
			return res.json(resumen);
		} catch (err) {
			console.error('Error dashboard resumenGeneralGestor:', err);
			return res.status(500).json({ mensaje: 'Error interno' });
		}
	}
}
