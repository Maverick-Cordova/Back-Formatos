import express from 'express';
import AutenticacionController from './controller';

const router = express.Router();

router.post('/iniciar-sesion', AutenticacionController.iniciarSesion);

export default router;
