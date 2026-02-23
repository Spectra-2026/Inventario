// routes/sistema.routes.js
// Endpoints del sistema: info de red, sesiones activas, auditoría
import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import { sesionesActivas } from '../services/sessions.store.js';
import { readAuditLines, getAuditFilePath } from '../services/auditoria.service.js';

const router = Router();

// GET /api/sistema/red — información de acceso en red (sin auth)
router.get('/red', (req, res) => {
  const ip   = process.env.SERVER_IP || 'localhost';
  const port = parseInt(process.env.PORT) || 3001;
  res.json({
    success: true,
    data: {
      ip,
      port,
      url: `http://${ip}:${port}`,
      isElectron: process.env.ELECTRON_APP === 'true',
    },
  });
});

// GET /api/sistema/sesiones — sesiones activas (solo admin/master)
router.get('/sesiones', authenticate, authorize('admin', 'master'), (req, res) => {
  const ahora = Date.now();
  const sesiones = Array.from(sesionesActivas.values()).map(s => ({
    id:             s.id,
    username:       s.username,
    nombre_completo: s.nombre_completo || s.username,
    rol:            s.rol,
    ip:             s.ip,
    lastActivity:   s.lastActivity,
    minutosInactivo: Math.floor((ahora - s.lastActivity) / 60000),
  }));
  // Ordenar: más reciente actividad primero
  sesiones.sort((a, b) => b.lastActivity - a.lastActivity);

  res.json({ success: true, data: sesiones });
});

// GET /api/sistema/auditoria — últimas 200 líneas del log (solo admin/master)
router.get('/auditoria', authenticate, authorize('admin', 'master'), (req, res) => {
  const limit = parseInt(req.query.limit) || 200;
  const lineas = readAuditLines(limit);

  // Parsear cada línea para devolver JSON estructurado
  const registros = lineas.map((linea, idx) => {
    const partes = linea.split(' | ');
    return {
      key:     idx,
      fecha:   partes[0]?.trim() || '',
      hora:    partes[1]?.trim() || '',
      usuario: partes[2]?.trim() || '',
      accion:  partes[3]?.trim() || '',
      detalle: partes[4]?.trim() || '',
    };
  });

  res.json({ success: true, data: registros, total: registros.length });
});

// GET /api/sistema/auditoria/download — descargar el archivo .log completo
router.get('/auditoria/download', authenticate, authorize('admin', 'master'), (req, res) => {
  const filePath = getAuditFilePath();
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ success: false, message: 'No hay registros de auditoría aún.' });
  }
  res.download(filePath, `auditoria_${new Date().toISOString().slice(0,10)}.log`);
});

export default router;
