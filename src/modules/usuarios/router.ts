import { Router } from 'express';
import { UsuariosController } from './controller';
import  requireRoles  from '../../middlewares/requireRoles'
import verificarToken from '../../middlewares/verificarToken';
const router = Router();

const usuarioController = new UsuariosController();

router.post('/usuarios',verificarToken ,requireRoles('Gestora'), usuarioController.registrar);
router.get('/usuarios/total',verificarToken ,requireRoles('Gestora'), usuarioController.total);
router.get('/usuarios/formatos', usuarioController.total);
router.get('/plantilla', verificarToken, requireRoles('Gestora'), usuarioController.obtenerPlantilla);
router.post('/registro-envio', verificarToken, usuarioController.insertEnvioUsuario);

export default router;