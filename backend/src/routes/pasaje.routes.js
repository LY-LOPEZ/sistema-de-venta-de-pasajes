import { Router } from 'express';
import { PasajeController } from '../controllers/pasaje.controller.js';

const router = Router();

// Obtener los asientos/pasajes de un viaje
router.get('/viaje/:viajeId', PasajeController.getPasajesViaje);

// Generar los asientos para un nuevo viaje
router.post('/generar', PasajeController.generarAsientos);

// Comprar un pasaje (seleccionar asiento)
router.post('/comprar', PasajeController.comprarAsiento);

export default router;
