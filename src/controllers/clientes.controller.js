import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getAllClientes = async (req, res) => {
  try {
    const { search } = req.query;
    const where = { activo: true };
    if (search) {
      where.OR = [
        { nombre: { contains: search } },
        { email: { contains: search } },
        { telefono: { contains: search } },
      ];
    }
    const clientes = await prisma.cliente.findMany({
      where,
      orderBy: { nombre: 'asc' }
    });
    res.json({ success: true, data: clientes });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error al obtener clientes' });
  }
};

export const getClienteById = async (req, res) => {
  try {
    const { id } = req.params;
    const cliente = await prisma.cliente.findUnique({
      where: { id: parseInt(id) }
    });
    if (!cliente) return res.status(404).json({ success: false, message: 'Cliente no encontrado' });
    res.json({ success: true, data: cliente });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error al obtener cliente' });
  }
};

export const createCliente = async (req, res) => {
  try {
    const { nombre, telefono, email, direccion, ciudad, tipo_cliente } = req.body;
    if (!nombre) return res.status(400).json({ success: false, message: 'El nombre es requerido' });
    const cliente = await prisma.cliente.create({
      data: { nombre, telefono, email, direccion, ciudad, tipo_cliente: tipo_cliente || 'particular' }
    });
    res.status(201).json({ success: true, data: cliente, message: 'Cliente creado exitosamente' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error al crear cliente' });
  }
};

export const updateCliente = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, telefono, email, direccion, ciudad, tipo_cliente } = req.body;
    const cliente = await prisma.cliente.update({
      where: { id: parseInt(id) },
      data: { nombre, telefono, email, direccion, ciudad, tipo_cliente }
    });
    res.json({ success: true, data: cliente, message: 'Cliente actualizado exitosamente' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error al actualizar cliente' });
  }
};

export const deleteCliente = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.cliente.update({
      where: { id: parseInt(id) },
      data: { activo: false }
    });
    res.json({ success: true, message: 'Cliente eliminado exitosamente' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error al eliminar cliente' });
  }
};
