import express from 'express';
import { getInventarioReport, getVentasReport } from '../controllers/reportes.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = express.Router();
router.use(authenticate);

router.get('/inventario', getInventarioReport);
router.get('/ventas', getVentasReport);

export default router;
