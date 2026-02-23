import express from 'express';
import { getAllProveedores, getProveedorById, createProveedor, updateProveedor, deleteProveedor } from '../controllers/proveedores.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = express.Router();
router.use(authenticate);

router.get('/', getAllProveedores);
router.get('/:id', getProveedorById);
router.post('/', createProveedor);
router.put('/:id', updateProveedor);
router.delete('/:id', deleteProveedor);

export default router;
