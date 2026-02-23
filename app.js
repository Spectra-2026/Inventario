// app.js — Punto de entrada para despliegue en cPanel / servidor web Linux
// Este archivo configura las rutas de datos y luego arranca el servidor Express.
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Crear directorios necesarios si no existen
const dataDir    = path.join(__dirname, 'data');
const uploadsDir = path.join(__dirname, 'uploads');
fs.mkdirSync(dataDir,    { recursive: true });
fs.mkdirSync(uploadsDir, { recursive: true });

// Rutas de producción (solo se aplican si no están ya definidas)
process.env.NODE_ENV       ??= 'production';
process.env.FRONTEND_DIST  ??= path.join(__dirname, 'frontend-dist');
process.env.BACKUP_PATH    ??= path.join(dataDir, 'backup_inventario.xlsx');
process.env.AUDIT_LOG_PATH ??= path.join(dataDir, 'auditoria.log');
process.env.UPLOADS_PATH   ??= uploadsDir;

// Arrancar el servidor
await import('./src/server.js');
