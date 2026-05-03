import { Router } from 'express';
import { AdminController } from '../controllers/admin.controller.js';

const router = Router();

router.get('/:table', AdminController.getAll);
router.get('/:table/:id', AdminController.getOne);
router.post('/:table', AdminController.create);
router.put('/:table/:id', AdminController.update);
router.delete('/:table/:id', AdminController.delete);

export default router;
