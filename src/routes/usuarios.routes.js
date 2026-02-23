import express from 'express';
import { getAllUsuarios, createUsuario, updateUsuario } from '../controllers/usuarios.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();
router.use(authenticate);

router.get('/', getAllUsuarios);
router.post('/', authorize('master', 'administrador'), createUsuario);
router.put('/:id', authorize('master', 'administrador'), updateUsuario);

export default router;
