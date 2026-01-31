import { Router } from 'express';
import { DashboardController } from './controllers';
import requireRoles from '../../middlewares/requireRoles';
import verificarToken from '../../middlewares/verificarToken';

const router = Router();

router.get('/resumen-docente/:usuarioId',
    verificarToken,
    requireRoles('Gestora', 'Investigador', 'Docente', 'Gestora_transferencia'), 
    DashboardController.resumenDocente);

router.get('/resumen-general',
    verificarToken ,requireRoles('Gestora', 'Investigador', 'Docente', 'Gestora_transferencia'),
    DashboardController.resumenGeneralGestor);


export default router;
