// packages/backend/src/routes/articulos.routes.js
import express from 'express';
import {
  getAllArticulos,
  getArticuloById,
  createArticulo,
  updateArticulo,
  deleteArticulo,
  getArticulosByCategoria,
  getArticulosLowStock
} from '../controllers/articulos.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// GET all articulos
router.get('/', getAllArticulos);

// GET articulos with low stock
router.get('/low-stock', getArticulosLowStock);

// GET articulos by category
router.get('/categoria/:categoriaId', getArticulosByCategoria);

// GET single articulo
router.get('/:id', getArticuloById);

// CREATE articulo (admins and masters only)
router.post('/', authorize('master', 'administrador'), createArticulo);

// UPDATE articulo (admins and masters only)
router.put('/:id', authorize('master', 'administrador'), updateArticulo);

// DELETE articulo (masters only)
router.delete('/:id', authorize('master'), deleteArticulo);

export default router;
