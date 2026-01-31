import { Router } from 'express';
import { ProductosController } from './controller';
import { validarCrearProducto } from './validacion';
import { upload } from '../../global/configuracion/multer';
import verificarToken from '../../middlewares/verificarToken';

const router = Router();
 
router.post(
  '/',
  verificarToken,
  validarCrearProducto,
  ProductosController.crear
);

router.get(
  '/envio/:envioId',
  verificarToken,
  ProductosController.listar
);

export default router;
