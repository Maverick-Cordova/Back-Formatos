
import { DashboardRepository } from './repository';

const repo = new DashboardRepository();

export class DashboardService {
	async obtenerResumenDocente(usuarioId: number) {
		return await repo.obtenerResumenDocente(usuarioId);
	}

    	async obtenerResumenGeneralGestor(semestreId?: number) {
		return await repo.obtenerResumenGeneralGestor(semestreId);
	}
}
