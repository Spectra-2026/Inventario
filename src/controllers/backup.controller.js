// backup.controller.js
import { exportTabla, backupCompleto, BACKUP_PATH } from '../services/backup.service.js';
import fs from 'fs';

const TABLAS_VALIDAS = [
  'articulos', 'ventas', 'compras', 'clientes',
  'proveedores', 'categorias', 'inventario', 'usuarios',
];

// GET /api/backup/download/:tabla
export const downloadTabla = async (req, res) => {
  const { tabla } = req.params;
  if (!TABLAS_VALIDAS.includes(tabla)) {
    return res.status(400).json({ success: false, message: `Tabla inválida: ${tabla}` });
  }
  try {
    const buffer   = await exportTabla(tabla);
    const filename = `backup_${tabla}_${new Date().toISOString().slice(0, 10)}.xlsx`;
    res.setHeader('Content-Type',        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(buffer);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/backup/download/all  → descarga el último backup completo del disco
export const downloadAll = async (req, res) => {
  try {
    // Generar uno fresco antes de enviarlo
    await backupCompleto();
    const filename = 'backup_ultra_inventario.xlsx';
    res.setHeader('Content-Type',        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    fs.createReadStream(BACKUP_PATH).pipe(res);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
