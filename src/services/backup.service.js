// ============================================================
// backup.service.js — Exporta todas las tablas a Excel (.xlsx)
// Backup automático cada 10 min + descarga manual por tabla
// ============================================================
import * as XLSX from 'xlsx';
import { PrismaClient } from '@prisma/client';
import path from 'path';
import { fileURLToPath } from 'url';

const prisma = new PrismaClient();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Ruta raíz del proyecto (InventarioUltra/) — sobreescribible con env var para despliegues web
const ROOT_DIR    = path.resolve(__dirname, '../../../../');
const BACKUP_PATH = process.env.BACKUP_PATH || path.join(ROOT_DIR, 'backup_ultra_inventario.xlsx');

// ── Helpers ───────────────────────────────────────────────────────

function flattenRecord(record) {
  const flat = {};
  for (const [k, v] of Object.entries(record)) {
    if (v !== null && typeof v === 'object' && !Array.isArray(v) && !(v instanceof Date)) {
      for (const [sk, sv] of Object.entries(v)) {
        flat[`${k}_${sk}`] = sv instanceof Date ? sv.toISOString() : (sv ?? '');
      }
    } else if (Array.isArray(v)) {
      flat[k] = v.length; // cantidad de filas hijas
    } else {
      flat[k] = v instanceof Date ? v.toISOString() : (v ?? '');
    }
  }
  return flat;
}

function toRows(records) {
  if (!records || records.length === 0) return [['Sin datos']];
  const keys   = Object.keys(records[0]);
  const rows   = records.map(r => keys.map(k => r[k] ?? ''));
  return [keys, ...rows];
}

function addSheet(wb, nombre, records) {
  const flat = records.map(flattenRecord);
  const rows = toRows(flat);
  const ws   = XLSX.utils.aoa_to_sheet(rows);
  const colWidths = rows[0].map((_, ci) =>
    Math.min(50, Math.max(12, ...rows.map(r => String(r[ci] ?? '').length)))
  );
  ws['!cols'] = colWidths.map(w => ({ wch: w }));
  XLSX.utils.book_append_sheet(wb, ws, nombre.slice(0, 31));
}

// ── Consultas por tabla ───────────────────────────────────────────

const queries = {
  articulos: () => prisma.articulo.findMany({
    include: {
      categoria: { select: { nombre: true } },
      proveedor: { select: { nombre: true } },
    },
    orderBy: { id: 'asc' },
  }),

  ventas: () => prisma.venta.findMany({
    include: {
      cliente:  { select: { nombre: true } },
      vendedor: { select: { nombre_completo: true } },
    },
    orderBy: { id: 'asc' },
  }),

  compras: () => prisma.ordenCompra.findMany({
    include: { proveedor: { select: { nombre: true } } },
    orderBy: { id: 'asc' },
  }),

  clientes:    () => prisma.cliente.findMany({ orderBy: { id: 'asc' } }),
  proveedores: () => prisma.proveedor.findMany({ orderBy: { id: 'asc' } }),
  categorias:  () => prisma.categoria.findMany({ orderBy: { id: 'asc' } }),

  inventario: () => prisma.movimientoInventario.findMany({
    include: { articulo: { select: { nombre: true, sku: true } } },
    orderBy: { id: 'asc' },
  }),

  usuarios: () => prisma.usuario.findMany({
    select: {
      id: true, username: true, nombre_completo: true,
      email: true, rol: true, estado: true,
      ultimo_login: true, createdAt: true,
    },
    orderBy: { id: 'asc' },
  }),
};

// ── Exportar UNA tabla → buffer xlsx para descarga ────────────────

export async function exportTabla(tabla) {
  const query = queries[tabla];
  if (!query) throw new Error(`Tabla desconocida: "${tabla}"`);

  const records = await query();
  const wb      = XLSX.utils.book_new();
  addSheet(wb, tabla, records);

  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
}

// ── Backup completo → sobreescribe archivo en disco ───────────────

export async function backupCompleto() {
  const wb = XLSX.utils.book_new();

  for (const [tabla, query] of Object.entries(queries)) {
    try {
      const records = await query();
      addSheet(wb, tabla, records);
    } catch (err) {
      const ws = XLSX.utils.aoa_to_sheet([[`Error: ${err.message}`]]);
      XLSX.utils.book_append_sheet(wb, ws, tabla.slice(0, 31));
    }
  }

  // Hoja de metadatos
  const meta = XLSX.utils.aoa_to_sheet([
    ['Sistema', 'Ultra Inventario'],
    ['Fecha',   new Date().toLocaleString('es-VE')],
    ['Tablas',  Object.keys(queries).join(', ')],
  ]);
  XLSX.utils.book_append_sheet(wb, meta, 'Info');

  XLSX.writeFile(wb, BACKUP_PATH);
  console.log(`[Backup] ✅ ${new Date().toLocaleString('es-VE')} → ${BACKUP_PATH}`);
  return BACKUP_PATH;
}

export { BACKUP_PATH, queries };
