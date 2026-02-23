// backup.routes.js
import express from 'express';
import { downloadTabla, downloadAll } from '../controllers/backup.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();
router.use(authenticate);

// Solo admin y master pueden descargar backups
router.get('/download/all',    authorize('master', 'administrador'), downloadAll);
router.get('/download/:tabla', authorize('master', 'administrador'), downloadTabla);

export default router;
