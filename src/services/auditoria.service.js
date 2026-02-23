// services/auditoria.service.js
// Registro de auditoría append-only. Nunca se sobreescribe.
// Formato: FECHA | HORA | USUARIO (rol) | ACCIÓN | DETALLE
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Raíz del proyecto (InventarioUltra/)
const ROOT_DIR = path.resolve(__dirname, '../../../../');

export function getAuditFilePath() {
  return process.env.AUDIT_LOG_PATH || path.join(ROOT_DIR, 'auditoria.log');
}

// ── Mapeo de método+ruta a texto legible ──────────────────────────
function describir(method, urlPath) {
  const m = method.toUpperCase();
  // Normalizar parámetros dinámicos: /api/articulos/123 → /api/articulos/:id
  const normalized = urlPath.replace(/\/\d+/g, '/:id');

  const mapa = {
    'POST /api/auth/login':            'Inició sesión',
    'POST /api/auth/logout':           'Cerró sesión',
    'POST /api/ventas':                'Registró venta',
    'DELETE /api/ventas/:id':          'Anuló venta',
    'POST /api/compras':               'Creó orden de compra',
    'PUT /api/compras/:id':            'Actualizó orden de compra',
    'PUT /api/compras/:id/recibir':    'Recibió orden de compra',
    'DELETE /api/compras/:id':         'Anuló orden de compra',
    'POST /api/articulos':             'Creó artículo',
    'PUT /api/articulos/:id':          'Actualizó artículo',
    'DELETE /api/articulos/:id':       'Eliminó artículo',
    'POST /api/usuarios':              'Creó usuario',
    'PUT /api/usuarios/:id':           'Actualizó usuario',
    'DELETE /api/usuarios/:id':        'Eliminó usuario',
    'POST /api/clientes':              'Creó cliente',
    'PUT /api/clientes/:id':           'Actualizó cliente',
    'DELETE /api/clientes/:id':        'Eliminó cliente',
    'POST /api/proveedores':           'Creó proveedor',
    'PUT /api/proveedores/:id':        'Actualizó proveedor',
    'DELETE /api/proveedores/:id':     'Eliminó proveedor',
    'POST /api/categorias':            'Creó categoría',
    'PUT /api/categorias/:id':         'Actualizó categoría',
    'DELETE /api/categorias/:id':      'Eliminó categoría',
    'POST /api/demo/reset':            'Reinició datos demo',
  };

  const key = `${m} ${normalized}`;
  if (mapa[key]) return mapa[key];

  // Genéricos: extraer entidad del path
  const partes = urlPath.replace('/api/', '').split('/');
  const entidad = partes[0] || 'registro';
  if (m === 'POST')            return `Creó registro en ${entidad}`;
  if (m === 'PUT' || m === 'PATCH') return `Actualizó registro en ${entidad}`;
  if (m === 'DELETE')          return `Eliminó registro en ${entidad}`;
  return `Operación en ${entidad}`;
}

// ── Extraer detalle breve de la respuesta ─────────────────────────
function extraerDetalle(data) {
  if (!data || typeof data !== 'object') return '';
  const d = data.data || data;
  if (!d || typeof d !== 'object') return '';

  // Intentar campos descriptivos comunes
  const campos = [
    'nro_orden', 'numero', 'codigo', 'username', 'nombre', 'nombre_completo',
    'descripcion', 'id',
  ];
  for (const c of campos) {
    if (d[c] != null) return `${c}: ${d[c]}`;
  }
  return '';
}

// ── Escribir línea al log ─────────────────────────────────────────
export function logAudit(user, method, urlPath, ip, responseData) {
  try {
    const now    = new Date();
    const fecha  = now.toISOString().slice(0, 10);          // 2026-02-23
    const hora   = now.toTimeString().slice(0, 8);           // 14:35:02
    const quien  = `${user.username} (${user.rol})`;
    const accion = describir(method, urlPath);
    const detalle = extraerDetalle(responseData);

    const linea = `${fecha} | ${hora} | ${quien} | ${accion}${detalle ? ' | ' + detalle : ''}\n`;

    const filePath = getAuditFilePath();
    fs.appendFileSync(filePath, linea, 'utf8');
  } catch (_) {
    // El log de auditoría nunca debe bloquear la respuesta
  }
}

// ── Leer las últimas N líneas ─────────────────────────────────────
export function readAuditLines(limit = 200) {
  try {
    const filePath = getAuditFilePath();
    if (!fs.existsSync(filePath)) return [];
    const contenido = fs.readFileSync(filePath, 'utf8');
    const lineas = contenido.split('\n').filter(l => l.trim() !== '');
    // Devolver las últimas N en orden cronológico inverso (más recientes primero)
    return lineas.slice(-limit).reverse();
  } catch (_) {
    return [];
  }
}

// ── Ruta completa del archivo ─────────────────────────────────────
export { getAuditFilePath as auditFilePath };
