// services/sessions.store.js
// Almacén en memoria de sesiones activas. Se resetea con el servidor (correcto para
// una app Electron de servidor único). No requiere migración de base de datos.

/** @type {Map<number, {id:number, username:string, nombre_completo:string, rol:string, ip:string, lastActivity:number}>} */
export const sesionesActivas = new Map();

// Elimina sesiones inactivas > 30 minutos cada 5 minutos
setInterval(() => {
  const threshold = Date.now() - 30 * 60 * 1000;
  for (const [id, s] of sesionesActivas.entries()) {
    if (s.lastActivity < threshold) sesionesActivas.delete(id);
  }
}, 5 * 60 * 1000);
