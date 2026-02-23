import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getAllCategorias = async (req, res) => {
  try {
    const categorias = await prisma.categoria.findMany({
      orderBy: { nombre: 'asc' }
    });
    res.json({ success: true, data: categorias });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error al obtener categorías' });
  }
};

export const createCategoria = async (req, res) => {
  try {
    const { nombre, descripcion } = req.body;
    const categoria = await prisma.categoria.create({
      data: { nombre, descripcion }
    });
    res.status(201).json({ success: true, data: categoria });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error al crear categoría' });
  }
};
