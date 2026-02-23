// packages/backend/src/controllers/articulos.controller.js
import { PrismaClient } from '@prisma/client';
import { nanoid } from 'nanoid';

const prisma = new PrismaClient();

// GET all articulos with filters and pagination
export const getAllArticulos = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 50,
      search,
      categoria_id,
      proveedor_id,
      estado = 'activo',
      sortBy = 'creado_en',
      sortOrder = 'desc'
    } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    // Build where clause
    const where = {};

    if (search) {
      where.OR = [
        { sku: { contains: search } },
        { nombre: { contains: search } },
        { descripcion: { contains: search } }
      ];
    }

    if (categoria_id) {
      where.categoria_id = parseInt(categoria_id);
    }

    if (proveedor_id) {
      where.proveedor_id = parseInt(proveedor_id);
    }

    if (estado) {
      where.estado = estado;
    }

    // Get articulos with related data
    const [articulos, total] = await Promise.all([
      prisma.articulo.findMany({
        where,
        skip,
        take,
        orderBy: { [sortBy]: sortOrder },
        include: {
          categoria: {
            select: { id: true, nombre: true }
          },
          proveedor: {
            select: { id: true, nombre: true }
          },
          creador: {
            select: { id: true, nombre_completo: true }
          }
        }
      }),
      prisma.articulo.count({ where })
    ]);

    res.json({
      success: true,
      data: articulos,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error al obtener artículos:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener artículos',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// GET articulo by ID
export const getArticuloById = async (req, res) => {
  try {
    const { id } = req.params;

    const articulo = await prisma.articulo.findUnique({
      where: { id: parseInt(id) },
      include: {
        categoria: true,
        proveedor: true,
        creador: {
          select: { id: true, nombre_completo: true }
        },
        movimientosInventario: {
          take: 10,
          orderBy: { fecha: 'desc' },
          include: {
            usuario: {
              select: { nombre_completo: true }
            }
          }
        }
      }
    });

    if (!articulo) {
      return res.status(404).json({
        success: false,
        message: 'Artículo no encontrado'
      });
    }

    res.json({
      success: true,
      data: articulo
    });
  } catch (error) {
    console.error('Error al obtener artículo:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener artículo',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// CREATE new articulo
export const createArticulo = async (req, res) => {
  try {
    const {
      nombre,
      descripcion,
      categoria_id,
      proveedor_id,
      precio_compra,
      precio_venta,
      stock,
      nivel_minimo,
      ubicacion,
      imagen_url
    } = req.body;

    // Validate required fields
    if (!nombre || !categoria_id || !precio_venta) {
      return res.status(400).json({
        success: false,
        message: 'Nombre, categoría y precio de venta son requeridos'
      });
    }

    // Generate unique SKU
    const sku = `ART-${nanoid(8).toUpperCase()}`;

    // Create articulo
    const articulo = await prisma.articulo.create({
      data: {
        sku,
        nombre,
        descripcion,
        categoria_id: parseInt(categoria_id),
        proveedor_id: proveedor_id ? parseInt(proveedor_id) : null,
        precio_compra: parseFloat(precio_compra) || 0,
        precio_venta: parseFloat(precio_venta),
        stock: parseInt(stock) || 0,
        nivel_minimo: parseInt(nivel_minimo) || 10,
        ubicacion,
        imagen_url,
        creado_por: req.user.id,
        estado: 'activo'
      },
      include: {
        categoria: true,
        proveedor: true
      }
    });

    // Create initial inventory movement if stock > 0
    if (stock > 0) {
      await prisma.movimientoInventario.create({
        data: {
          articulo_id: articulo.id,
          cantidad: parseInt(stock),
          tipo_movimiento: 'entrada',
          motivo: 'Stock inicial',
          usuario_id: req.user.id
        }
      });
    }

    res.status(201).json({
      success: true,
      message: 'Artículo creado exitosamente',
      data: articulo
    });
  } catch (error) {
    console.error('Error al crear artículo:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear artículo',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// UPDATE articulo
export const updateArticulo = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      nombre,
      descripcion,
      categoria_id,
      proveedor_id,
      precio_compra,
      precio_venta,
      stock,
      nivel_minimo,
      ubicacion,
      imagen_url,
      estado
    } = req.body;

    // Check if articulo exists
    const existingArticulo = await prisma.articulo.findUnique({
      where: { id: parseInt(id) }
    });

    if (!existingArticulo) {
      return res.status(404).json({
        success: false,
        message: 'Artículo no encontrado'
      });
    }

    // Update articulo
    const updatedArticulo = await prisma.articulo.update({
      where: { id: parseInt(id) },
      data: {
        nombre,
        descripcion,
        categoria_id: categoria_id ? parseInt(categoria_id) : undefined,
        proveedor_id: proveedor_id ? parseInt(proveedor_id) : null,
        precio_compra: precio_compra ? parseFloat(precio_compra) : undefined,
        precio_venta: precio_venta ? parseFloat(precio_venta) : undefined,
        stock: stock !== undefined ? parseInt(stock) : undefined,
        nivel_minimo: nivel_minimo ? parseInt(nivel_minimo) : undefined,
        ubicacion,
        imagen_url,
        estado
      },
      include: {
        categoria: true,
        proveedor: true
      }
    });

    res.json({
      success: true,
      message: 'Artículo actualizado exitosamente',
      data: updatedArticulo
    });
  } catch (error) {
    console.error('Error al actualizar artículo:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar artículo',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// DELETE articulo (soft delete)
export const deleteArticulo = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if articulo exists
    const articulo = await prisma.articulo.findUnique({
      where: { id: parseInt(id) }
    });

    if (!articulo) {
      return res.status(404).json({
        success: false,
        message: 'Artículo no encontrado'
      });
    }

    // Soft delete (change status to inactive)
    await prisma.articulo.update({
      where: { id: parseInt(id) },
      data: { estado: 'inactivo' }
    });

    res.json({
      success: true,
      message: 'Artículo eliminado exitosamente'
    });
  } catch (error) {
    console.error('Error al eliminar artículo:', error);
    res.status(500).json({
      success: false,
      message: 'Error al eliminar artículo',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// GET articulos by categoria
export const getArticulosByCategoria = async (req, res) => {
  try {
    const { categoriaId } = req.params;

    const articulos = await prisma.articulo.findMany({
      where: {
        categoria_id: parseInt(categoriaId),
        estado: 'activo'
      },
      include: {
        proveedor: {
          select: { id: true, nombre: true }
        }
      }
    });

    res.json({
      success: true,
      data: articulos
    });
  } catch (error) {
    console.error('Error al obtener artículos por categoría:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener artículos',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// GET articulos with low stock
export const getArticulosLowStock = async (req, res) => {
  try {
    const articulos = await prisma.articulo.findMany({
      where: {
        estado: 'activo',
        stock: {
          lte: prisma.articulo.fields.nivel_minimo
        }
      },
      include: {
        categoria: {
          select: { id: true, nombre: true }
        },
        proveedor: {
          select: { id: true, nombre: true }
        }
      },
      orderBy: { stock: 'asc' }
    });

    res.json({
      success: true,
      data: articulos,
      count: articulos.length
    });
  } catch (error) {
    console.error('Error al obtener artículos con stock bajo:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener artículos',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};
