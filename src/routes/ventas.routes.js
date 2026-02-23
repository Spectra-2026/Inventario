import express from 'express';
import { getAllVentas, getVentaById, createVenta } from '../controllers/ventas.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = express.Router();
router.use(authenticate);

router.get('/', getAllVentas);
router.get('/:id', getVentaById);
router.post('/', createVenta);

export default router;
