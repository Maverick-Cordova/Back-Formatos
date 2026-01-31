import { Router } from 'express';
import { Formato3Controller } from './controller';
import verificarToken from '../../middlewares/verificarToken';
import { validarCrearCapacitacion } from './validacion';
import { upload } from '../../global/configuracion/multer';

const router = Router();


//router.post('/', verificarToken, validarCrearCapacitacion, Formato3Controller.crear);
router.post('/', verificarToken, upload.single('documento'), validarCrearCapacitacion, Formato3Controller.crear);
router.get('/envio/:envioId', verificarToken, Formato3Controller.listarPorEnvio);
router.get('/envio/:envioId/docente', verificarToken, Formato3Controller.obtenerNombreDocentePorEnvio);
router.get('/usuario/:usuarioId/docente', verificarToken, Formato3Controller.obtenerNombreDocentePorUsuario);

export default router;
