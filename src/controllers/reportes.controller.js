import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getInventarioReport = async (req, res) => {
  try {
    const articulos = await prisma.articulo.findMany({
      where: { estado: 'activo' },
      include: {
        categoria: true,
        proveedor: true
      }
    });
    res.json({ success: true, data: articulos });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error al generar reporte' });
  }
};

export const getVentasReport = async (req, res) => {
  try {
    const { fechaInicio, fechaFin } = req.query;
    const where = {};
    
    if (fechaInicio && fechaFin) {
      where.fecha = {
        gte: new Date(fechaInicio),
        lte: new Date(fechaFin)
      };
    }

    const ventas = await prisma.venta.findMany({
      where,
      include: {
        cliente: true,
        vendedor: { select: { nombre_completo: true } }
      }
    });
    
    const total = ventas.reduce((sum, v) => sum + parseFloat(v.total), 0);
    res.json({ success: true, data: ventas, total });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error al generar reporte' });
  }
};
