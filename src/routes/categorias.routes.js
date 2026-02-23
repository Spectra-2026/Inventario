import express from 'express';
import { getAllCategorias, createCategoria } from '../controllers/categorias.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = express.Router();
router.use(authenticate);

router.get('/', getAllCategorias);
router.post('/', createCategoria);

export default router;
