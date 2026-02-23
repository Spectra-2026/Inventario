import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

export const getAllUsuarios = async (req, res) => {
  try {
    const usuarios = await prisma.usuario.findMany({
      select: {
        id: true,
        username: true,
        email: true,
        nombre_completo: true,
        rol: true,
        estado: true,
        ultimo_login: true,
        creado_en: true
      },
      orderBy: { creado_en: 'desc' }
    });
    res.json({ success: true, data: usuarios });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error al obtener usuarios' });
  }
};

export const createUsuario = async (req, res) => {
  try {
    const { username, password, email, nombre_completo, rol } = req.body;
    
    const hashedPassword = await bcrypt.hash(password, 12);
    
    const usuario = await prisma.usuario.create({
      data: {
        username,
        password_hash: hashedPassword,
        email,
        nombre_completo,
        rol: rol || 'asesor',
        creado_por: req.user.id
      },
      select: {
        id: true,
        username: true,
        email: true,
        nombre_completo: true,
        rol: true
      }
    });

    res.status(201).json({ success: true, message: 'Usuario creado', data: usuario });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error al crear usuario' });
  }
};

export const updateUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre_completo, email, rol, estado } = req.body;

    const usuario = await prisma.usuario.update({
      where: { id: parseInt(id) },
      data: { nombre_completo, email, rol, estado }
    });

    res.json({ success: true, message: 'Usuario actualizado', data: usuario });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error al actualizar usuario' });
  }
};
