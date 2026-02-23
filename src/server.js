// packages/backend/src/server.js
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Import routes
import authRoutes from './routes/auth.routes.js';
import articulosRoutes from './routes/articulos.routes.js';
import ventasRoutes from './routes/ventas.routes.js';
import comprasRoutes from './routes/compras.routes.js';
import usuariosRoutes from './routes/usuarios.routes.js';
import categoriasRoutes from './routes/categorias.routes.js';
import proveedoresRoutes from './routes/proveedores.routes.js';
import clientesRoutes from './routes/clientes.routes.js';
import reportesRoutes from './routes/reportes.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import backupRoutes from './routes/backup.routes.js';
import demoRoutes from './routes/demo.routes.js';
import inventarioRoutes from './routes/inventario.routes.js';
import sistemaRoutes from './routes/sistema.routes.js';

// Backup automático
import cron from 'node-cron';
import { backupCompleto } from './services/backup.service.js';

// Import middleware
import { errorHandler } from './middleware/error.middleware.js';
import { notFound } from './middleware/notFound.middleware.js';
import { auditMiddleware } from './middleware/audit.middleware.js';

// ES module dirname fix
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../../.env') });

// Initialize Express app
const app = express();

// Trust proxy for rate limiting behind reverse proxy
app.set('trust proxy', 1);

// Security middleware
app.use(helmet());

// CORS configuration
// El frontend es servido por Express (mismo origen en producción/Electron),
// por lo que CORS solo aplica en dev. En producción se permite todo para
// compatibilidad con Cloudflare Tunnel y acceso remoto.
const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:5173'];
const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    if (process.env.NODE_ENV === 'production') return callback(null, true);
    callback(new Error('CORS: origen no permitido'));
  },
  credentials: true,
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Compression middleware
app.use(compression());

// Logging middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  message: 'Demasiadas peticiones desde esta IP, por favor intente más tarde.',
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// Auditoría global: registra POST/PUT/DELETE exitosos en el log
app.use('/api/', auditMiddleware);

// Root endpoint — en dev redirige al puerto de Vite; en Electron/producción lo sirve el static middleware
if (process.env.NODE_ENV === 'development' && !process.env.ELECTRON_APP) {
  app.get('/', (req, res) => {
    res.redirect('http://localhost:5173');
  });
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/articulos', articulosRoutes);
app.use('/api/ventas', ventasRoutes);
app.use('/api/compras', comprasRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/categorias', categoriasRoutes);
app.use('/api/proveedores', proveedoresRoutes);
app.use('/api/clientes', clientesRoutes);
app.use('/api/reportes', reportesRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/backup',    backupRoutes);
app.use('/api/demo',      demoRoutes);
app.use('/api/inventario', inventarioRoutes);
app.use('/api/sistema',   sistemaRoutes);

// Static files (for uploads)
const uploadsPath = process.env.UPLOADS_PATH || path.join(__dirname, '../../uploads');
app.use('/uploads', express.static(uploadsPath));

// Servir frontend React (modo producción / empaquetado Electron)
const frontendDist = process.env.FRONTEND_DIST || path.join(__dirname, '../../frontend/dist');
app.use(express.static(frontendDist));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next();
  const indexFile = path.join(frontendDist, 'index.html');
  res.sendFile(indexFile, (err) => { if (err) next(); });
});

// 404 handler
app.use(notFound);

// Error handler (must be last)
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 3000;
const server = app.listen(PORT, '0.0.0.0', () => {
  console.log('');
  console.log('╔═══════════════════════════════════════════════════════╗');
  console.log('║                                                       ║');
  console.log('║        🚀 ULTRAINVENTARIO API SERVER 🚀              ║');
  console.log('║                                                       ║');
  console.log('╠═══════════════════════════════════════════════════════╣');
  console.log(`║  Server running on: http://localhost:${PORT}          ║`);
  console.log(`║  Environment: ${process.env.NODE_ENV?.toUpperCase().padEnd(37)} ║`);
  console.log(`║  Database: ${(process.env.DATABASE_URL?.includes('postgresql') ? 'PostgreSQL' : 'SQLite').padEnd(42)} ║`);
  console.log('║                                                       ║');
  console.log('╠═══════════════════════════════════════════════════════╣');
  console.log('║  Available endpoints:                                 ║');
  console.log('║  • GET  /health                                       ║');
  console.log('║  • POST /api/auth/login                               ║');
  console.log('║  • POST /api/auth/register                            ║');
  console.log('║  • GET  /api/articulos                                ║');
  console.log('║  • GET  /api/ventas                                   ║');
  console.log('║  • GET  /api/compras                                  ║');
  console.log('║  • GET  /api/dashboard/stats                          ║');
  console.log('╚═══════════════════════════════════════════════════════╝');
  console.log('');
});

// ── Backup automático cada 10 minutos ────────────────────────────
// Se ejecuta silenciosamente; sobreescribe backup_ultra_inventario.xlsx
cron.schedule('*/10 * * * *', async () => {
  try {
    await backupCompleto();
  } catch (err) {
    console.error('[Backup] Error en backup automático:', err.message);
  }
});

// Backup inicial al arrancar el servidor
backupCompleto().catch(err =>
  console.error('[Backup] Error en backup inicial:', err.message)
);

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});

export default app;
