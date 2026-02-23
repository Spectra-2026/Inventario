// demo.routes.js
import express from 'express';
import { generarDemo, borrarDemo, estadoDemo } from '../controllers/demo.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();
router.use(authenticate);
router.use(authorize('master', 'administrador'));

router.get('/estado',  estadoDemo);
router.post('/generar', generarDemo);
router.delete('/borrar', borrarDemo);

export default router;
