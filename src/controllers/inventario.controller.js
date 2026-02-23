// inventario.controller.js
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// ══════════════════════════════════════════════════════════════════
//  GET /api/inventario/movimientos
//  Retorna historial de movimientos con filtros opcionales
// ══════════════════════════════════════════════════════════════════
export const getMovimientos = async (req, res) => {
  try {
    const {
      page   = 1,
      limit  = 100,
      tipo,
      search,
      articulo_id,
    } = req.query;

    const where = {};
    if (tipo)        where.tipo_movimiento = tipo;
    if (articulo_id) where.articulo_id = parseInt(articulo_id);
    if (search) {
      where.articulo = { nombre: { contains: search } };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    const [movimientos, total] = await Promise.all([
      prisma.movimientoInventario.findMany({
        where,
        skip,
        take,
        orderBy: { fecha: 'desc' },
        include: {
          articulo: { select: { id: true, sku: true, nombre: true } },
          usuario:  { select: { id: true, nombre_completo: true } },
        },
      }),
      prisma.movimientoInventario.count({ where }),
    ]);

    // Normalizar campo "responsable" para el frontend
    const data = movimientos.map(m => ({
      ...m,
      responsable: m.usuario,
    }));

    res.json({
      success: true,
      data,
      pagination: { total, page: parseInt(page), limit: parseInt(limit) },
    });
  } catch (error) {
    console.error('[Inventario] Error getMovimientos:', error);
    res.status(500).json({ success: false, message: 'Error al obtener movimientos de inventario' });
  }
};

// ══════════════════════════════════════════════════════════════════
//  POST /api/inventario/ajustes
//  Registra un ajuste y actualiza el stock del artículo
// ══════════════════════════════════════════════════════════════════
export const registrarAjuste = async (req, res) => {
  try {
    const { articulo_id, tipo_ajuste, cantidad, notas } = req.body;

    if (!articulo_id || !tipo_ajuste || !cantidad) {
      return res.status(400).json({
        success: false,
        message: 'articulo_id, tipo_ajuste y cantidad son obligatorios',
      });
    }

    const cant = parseInt(cantidad);
    if (isNaN(cant) || cant <= 0) {
      return res.status(400).json({ success: false, message: 'La cantidad debe ser un número positivo' });
    }

    // Los ajustes de tipo "sobrante" incrementan stock; el resto lo reducen
    const esEntrada = tipo_ajuste === 'sobrante';

    const articulo = await prisma.articulo.findUnique({ where: { id: parseInt(articulo_id) } });
    if (!articulo) {
      return res.status(404).json({ success: false, message: 'Artículo no encontrado' });
    }

    const stockAnterior = articulo.stock;
    const stockNuevo    = esEntrada
      ? stockAnterior + cant
      : Math.max(0, stockAnterior - cant);
    const diferencia    = stockNuevo - stockAnterior;

    await prisma.$transaction(async (tx) => {
      // 1. Actualizar stock del artículo
      await tx.articulo.update({
        where: { id: articulo.id },
        data:  { stock: stockNuevo },
      });

      // 2. Registro en AjusteInventario
      await tx.ajusteInventario.create({
        data: {
          articulo_id:    articulo.id,
          stock_anterior: stockAnterior,
          stock_nuevo:    stockNuevo,
          diferencia,
          motivo:         tipo_ajuste,
          notas:          notas || null,
          usuario_id:     req.user.id,
        },
      });

      // 3. Movimiento de inventario para el historial
      await tx.movimientoInventario.create({
        data: {
          articulo_id:    articulo.id,
          cantidad:       cant,
          tipo_movimiento: esEntrada ? 'sobrante' : tipo_ajuste === 'merma' ? 'merma' : 'ajuste',
          motivo:         tipo_ajuste,
          referencia:     `AJUSTE-${tipo_ajuste.toUpperCase()}`,
          usuario_id:     req.user.id,
        },
      });
    });

    res.status(201).json({
      success: true,
      message: `Ajuste registrado. Stock: ${stockAnterior} → ${stockNuevo}`,
      data: { stock_anterior: stockAnterior, stock_nuevo: stockNuevo, diferencia },
    });
  } catch (error) {
    console.error('[Inventario] Error registrarAjuste:', error);
    res.status(500).json({ success: false, message: 'Error al registrar el ajuste de inventario' });
  }
};
