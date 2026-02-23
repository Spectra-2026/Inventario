import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getStats = async (req, res) => {
  try {
    const [
      totalArticulos,
      totalVentas,
      totalClientes,
      ventasHoy,
      articulosLowStock
    ] = await Promise.all([
      prisma.articulo.count({ where: { estado: 'activo' } }),
      prisma.venta.count(),
      prisma.cliente.count({ where: { activo: true } }),
      prisma.venta.aggregate({
        where: {
          fecha: {
            gte: new Date(new Date().setHours(0, 0, 0, 0))
          }
        },
        _sum: { total: true },
        _count: true
      }),
      prisma.articulo.count({
        where: {
          estado: 'activo',
          stock: { lte: prisma.articulo.fields.nivel_minimo }
        }
      })
    ]);

    const ventasPorMes = await prisma.venta.groupBy({
      by: ['fecha'],
      _sum: { total: true },
      _count: true,
      orderBy: { fecha: 'desc' },
      take: 12
    });

    res.json({
      success: true,
      data: {
        totalArticulos,
        totalVentas,
        totalClientes,
        ventasHoy: {
          total: ventasHoy._sum.total || 0,
          cantidad: ventasHoy._count
        },
        articulosLowStock,
        ventasPorMes
      }
    });
  } catch (error) {
    console.error('Error en stats:', error);
    res.status(500).json({ success: false, message: 'Error al obtener estadísticas' });
  }
};
