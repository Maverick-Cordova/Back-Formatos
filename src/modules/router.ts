import { Router } from 'express';
import autenticacionRoutes from './autenticacion/routes';
import formato3Routes from './formato 3/router';
import formato2Routes from './formato 2/router';
import usuariosRouter from './usuarios/router';
import dashboardRouter from './dashboard/router';
import documentosRouter from './documentos/router';

const router = Router();

router.use('/autenticacion', autenticacionRoutes);
router.use('/formato3', formato3Routes);
router.use('/formato2', formato2Routes);
router.use('/usuarios', usuariosRouter);
router.use('/dashboard', dashboardRouter);
router.use('/documento', documentosRouter);

export default router;