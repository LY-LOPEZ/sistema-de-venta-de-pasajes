import { Router } from 'express';
import { DespachoController } from '../controllers/despacho.controller.js';

const router = Router();

router.get('/viaje/:viajeId', DespachoController.getPasajerosViaje);
router.put('/pasaje/:pasajeId/abordo', DespachoController.marcarAbordaje);

export default router;
