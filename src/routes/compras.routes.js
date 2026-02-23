import express from 'express';
import { getAllOrdenes, getOrdenById, createOrden, recibirOrden } from '../controllers/compras.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();
router.use(authenticate);

router.get('/', getAllOrdenes);
router.get('/:id', getOrdenById);
router.post('/', authorize('master', 'administrador'), createOrden);
router.put('/:id/recibir', authorize('master', 'administrador'), recibirOrden);

export default router;
