import { PrismaClient } from '@prisma/client';
import { nanoid } from 'nanoid';

const prisma = new PrismaClient();

export const getAllVentas = async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [ventas, total] = await Promise.all([
      prisma.venta.findMany({
        skip,
        take: parseInt(limit),
        orderBy: { fecha: 'desc' },
        include: {
          cliente: { select: { id: true, nombre: true } },
          vendedor: { select: { id: true, nombre_completo: true } },
          detalles: {
            include: {
              articulo: { select: { id: true, sku: true, nombre: true } }
            }
          }
        }
      }),
      prisma.venta.count()
    ]);

    res.json({
      success: true,
      data: ventas,
      pagination: { total, page: parseInt(page), limit: parseInt(limit), totalPages: Math.ceil(total / parseInt(limit)) }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error al obtener ventas' });
  }
};

export const getVentaById = async (req, res) => {
  try {
    const venta = await prisma.venta.findUnique({
      where: { id: parseInt(req.params.id) },
      include: {
        cliente: true,
        vendedor: { select: { nombre_completo: true } },
        detalles: { include: { articulo: true } }
      }
    });

    if (!venta) return res.status(404).json({ success: false, message: 'Venta no encontrada' });
    res.json({ success: true, data: venta });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error al obtener venta' });
  }
};

export const createVenta = async (req, res) => {
  try {
    const { cliente_id, tipo_venta, metodo_pago, detalles, notas } = req.body;

    if (!cliente_id || !detalles || detalles.length === 0) {
      return res.status(400).json({ success: false, message: 'Cliente y detalles son requeridos' });
    }

    let subtotal = 0;
    let utilidadTotal = 0;

    const venta = await prisma.$transaction(async (tx) => {
      const nuevaVenta = await tx.venta.create({
        data: {
          nro_orden: `V-${nanoid(8).toUpperCase()}`,
          cliente_id: parseInt(cliente_id),
          tipo_venta: tipo_venta || 'compra',
          metodo_pago: metodo_pago || 'efectivo',
          vendedor_id: req.user.id,
          subtotal: 0,
          iva: 0,
          total: 0,
          utilidad: 0,
          estado: 'completada',
          notas
        }
      });

      for (const item of detalles) {
        const articulo = await tx.articulo.findUnique({ where: { id: parseInt(item.articulo_id) } });
        
        if (!articulo || articulo.stock < item.cantidad) {
          throw new Error(`Stock insuficiente para ${articulo?.nombre || 'artículo'}`);
        }

        const precio = parseFloat(item.precio_unitario) || articulo.precio_venta;
        const descuento = parseFloat(item.descuento) || 0;
        const subtotalItem = (precio * item.cantidad) - descuento;
        const utilidadItem = (precio - articulo.precio_compra) * item.cantidad - descuento;

        await tx.detalleVenta.create({
          data: {
            venta_id: nuevaVenta.id,
            articulo_id: articulo.id,
            cantidad: parseInt(item.cantidad),
            precio_unitario: precio,
            descuento,
            subtotal: subtotalItem,
            utilidad: utilidadItem
          }
        });

        await tx.articulo.update({
          where: { id: articulo.id },
          data: { stock: { decrement: parseInt(item.cantidad) } }
        });

        await tx.movimientoInventario.create({
          data: {
            articulo_id: articulo.id,
            cantidad: -parseInt(item.cantidad),
            tipo_movimiento: 'salida',
            motivo: 'Venta',
            referencia: nuevaVenta.nro_orden,
            usuario_id: req.user.id
          }
        });

        subtotal += subtotalItem;
        utilidadTotal += utilidadItem;
      }

      const iva = subtotal * 0.16;
      const total = subtotal + iva;

      return await tx.venta.update({
        where: { id: nuevaVenta.id },
        data: { subtotal, iva, total, utilidad: utilidadTotal },
        include: { detalles: { include: { articulo: true } } }
      });
    });

    res.status(201).json({ success: true, message: 'Venta creada exitosamente', data: venta });
  } catch (error) {
    console.error('Error al crear venta:', error);
    res.status(500).json({ success: false, message: error.message || 'Error al crear venta' });
  }
};
