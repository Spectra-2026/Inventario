import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import { getMovimientos, registrarAjuste } from '../controllers/inventario.controller.js';

const router = Router();

router.use(authenticate);

// GET /api/inventario/movimientos — todos pueden consultar
router.get('/movimientos', getMovimientos);

// POST /api/inventario/ajustes — solo admin/master
router.post('/ajustes', authorize('master', 'administrador'), registrarAjuste);

export default router;
