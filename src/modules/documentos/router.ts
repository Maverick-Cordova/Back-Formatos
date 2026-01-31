

import { Router } from 'express';
import { upload } from '../../global/configuracion/multer';
import { validarSubirFirmado } from './validacion';
import { DocumentosController } from './controller';
import { descargarFormulario } from '../../global/configuracion/descargar';
import verificarToken from '../../middlewares/verificarToken';
import requireRoles from '../../middlewares/requireRoles';
import { descargarFormularioCapacitacion } from '../../global/configuracion/descargarFormato3';


const router = Router();
//, { name: 'evidencia', maxCount: 1 }
router.post(
  '/subir-firmado',
  upload.fields([{ name: 'archivo', maxCount: 1 }]),
  validarSubirFirmado,
  (req, res, next) => {
    
    if (!req.file && (req as any).files) {
      const files = (req as any).files;
      if (files.archivo && files.archivo.length) req.file = files.archivo[0];
      else if (files.evidencia && files.evidencia.length) req.file = files.evidencia[0];
    }
    return DocumentosController.subirFirmado(req, res);
  }
);

router.get(
  '/envios/:envioId/descargar-formulario',
  descargarFormulario
);

router.get(
  '/envios/:envioId/descargar-formulario3',
  descargarFormularioCapacitacion
);

router.put(
  '/envios/:id/enviar-firma',
  verificarToken,
  requireRoles('Gestora'),
  DocumentosController.enviarAFirma
);

router.put(
  '/envios/:id/devolver',
  verificarToken,
  requireRoles('Gestora', 'Administrador'),
  DocumentosController.devolverEnvio
);

router.get(
  '/envios/:id/firmantes-pendientes',
  verificarToken,
  DocumentosController.firmantesPendientes
);
router.get(
  '/envios/:envioId/pendiente-por-rol/:rol',
  verificarToken,
  DocumentosController.documentoPendientePorRol
);

export default router;
