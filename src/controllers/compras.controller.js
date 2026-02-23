import { PrismaClient } from '@prisma/client';
import { nanoid } from 'nanoid';

const prisma = new PrismaClient();

export const getAllOrdenes = async (req, res) => {
  try {
    const ordenes = await prisma.ordenCompra.findMany({
      orderBy: { fecha_solicitud: 'desc' },
      include: {
        proveedor: { select: { id: true, nombre: true } },
        creador: { select: { nombre_completo: true } },
        detalles: { include: { articulo: { select: { sku: true, nombre: true } } } }
      }
    });
    res.json({ success: true, data: ordenes });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error al obtener órdenes' });
  }
};

export const getOrdenById = async (req, res) => {
  try {
    const { id } = req.params;
    const orden = await prisma.ordenCompra.findUnique({
      where: { id: parseInt(id) },
      include: {
        proveedor: { select: { id: true, nombre: true, contacto: true, telefono: true } },
        creador: { select: { nombre_completo: true } },
        recibidoPor: { select: { nombre_completo: true } },
        detalles: {
          include: {
            articulo: { select: { id: true, sku: true, nombre: true } }
          }
        }
      }
    });
    if (!orden) return res.status(404).json({ success: false, message: 'Orden no encontrada' });
    res.json({ success: true, data: orden });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error al obtener orden' });
  }
};

export const createOrden = async (req, res) => {
  try {
    const { proveedor_id, detalles, notas } = req.body;
    let subtotal = 0;

    const orden = await prisma.$transaction(async (tx) => {
      const nuevaOrden = await tx.ordenCompra.create({
        data: {
          nro_orden: `OC-${nanoid(8).toUpperCase()}`,
          proveedor_id: parseInt(proveedor_id),
          creado_por: req.user.id,
          estado: 'solicitada',
          notas
        }
      });

      for (const item of detalles) {
        const precio = parseFloat(item.precio_unitario) || 0;
        const cantidad = parseInt(item.cantidad_solicitada ?? item.cantidad);
        const subtotalItem = precio * cantidad;

        await tx.detalleOrdenCompra.create({
          data: {
            orden_id: nuevaOrden.id,
            articulo_id: parseInt(item.articulo_id),
            cantidad,
            precio_unitario: precio,
            subtotal: subtotalItem
          }
        });
        subtotal += subtotalItem;
      }

      const iva = subtotal * 0.16;
      return await tx.ordenCompra.update({
        where: { id: nuevaOrden.id },
        data: { subtotal, iva, total: subtotal + iva }
      });
    });

    res.status(201).json({ success: true, message: 'Orden creada exitosamente', data: orden });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error al crear orden' });
  }
};

export const recibirOrden = async (req, res) => {
  try {
    const { id } = req.params;
    const { cantidades_recibidas } = req.body;

    await prisma.$transaction(async (tx) => {
      const orden = await tx.ordenCompra.findUnique({
        where: { id: parseInt(id) },
        include: { detalles: true }
      });

      if (!orden) throw new Error('Orden no encontrada');

      for (const detalle of orden.detalles) {
        const cantidadRecibida = cantidades_recibidas?.[detalle.articulo_id] || detalle.cantidad;
        
        await tx.articulo.update({
          where: { id: detalle.articulo_id },
          data: { stock: { increment: cantidadRecibida } }
        });

        await tx.movimientoInventario.create({
          data: {
            articulo_id: detalle.articulo_id,
            cantidad: cantidadRecibida,
            tipo_movimiento: 'entrada',
            motivo: 'Compra',
            referencia: orden.nro_orden,
            usuario_id: req.user.id
          }
        });
      }

      await tx.ordenCompra.update({
        where: { id: parseInt(id) },
        data: {
          estado: 'recibida',
          fecha_recepcion: new Date(),
          recibido_por: req.user.id
        }
      });
    });

    res.json({ success: true, message: 'Orden recibida exitosamente' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
