import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getAllProveedores = async (req, res) => {
  try {
    const { search } = req.query;
    const where = { activo: true };
    if (search) {
      where.OR = [
        { nombre: { contains: search } },
        { email: { contains: search } },
        { contacto: { contains: search } },
      ];
    }
    const proveedores = await prisma.proveedor.findMany({
      where,
      orderBy: { nombre: 'asc' }
    });
    res.json({ success: true, data: proveedores });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error al obtener proveedores' });
  }
};

export const getProveedorById = async (req, res) => {
  try {
    const { id } = req.params;
    const proveedor = await prisma.proveedor.findUnique({
      where: { id: parseInt(id) }
    });
    if (!proveedor) return res.status(404).json({ success: false, message: 'Proveedor no encontrado' });
    res.json({ success: true, data: proveedor });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error al obtener proveedor' });
  }
};

export const createProveedor = async (req, res) => {
  try {
    const { nombre, contacto, telefono, email, direccion, ciudad, pais } = req.body;
    if (!nombre) return res.status(400).json({ success: false, message: 'El nombre es requerido' });
    const proveedor = await prisma.proveedor.create({
      data: { nombre, contacto, telefono, email, direccion, ciudad, pais }
    });
    res.status(201).json({ success: true, data: proveedor, message: 'Proveedor creado exitosamente' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error al crear proveedor' });
  }
};

export const updateProveedor = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, contacto, telefono, email, direccion, ciudad, pais } = req.body;
    const proveedor = await prisma.proveedor.update({
      where: { id: parseInt(id) },
      data: { nombre, contacto, telefono, email, direccion, ciudad, pais }
    });
    res.json({ success: true, data: proveedor, message: 'Proveedor actualizado exitosamente' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error al actualizar proveedor' });
  }
};

export const deleteProveedor = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.proveedor.update({
      where: { id: parseInt(id) },
      data: { activo: false }
    });
    res.json({ success: true, message: 'Proveedor eliminado exitosamente' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error al eliminar proveedor' });
  }
};
