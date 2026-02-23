// middleware/audit.middleware.js
// Intercepta res.json para registrar automáticamente todas las operaciones
// POST / PUT / PATCH / DELETE exitosas (2xx) en el log de auditoría.
import { logAudit } from '../services/auditoria.service.js';

export const auditMiddleware = (req, res, next) => {
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) return next();

  const originalJson = res.json.bind(res);

  res.json = (data) => {
    // Solo registrar si hay usuario autenticado y la respuesta es exitosa
    if (req.user && res.statusCode >= 200 && res.statusCode < 300) {
      logAudit(req.user, req.method, req.path, req.ip || 'unknown', data);
    }
    return originalJson(data);
  };

  next();
};
