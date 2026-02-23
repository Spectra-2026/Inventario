// packages/backend/src/controllers/auth.controller.js
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Login user
export const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // Validate input
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Usuario y contraseña son requeridos'
      });
    }

    // Find user
    const user = await prisma.usuario.findUnique({
      where: { username },
      select: {
        id: true,
        username: true,
        password_hash: true,
        email: true,
        nombre_completo: true,
        rol: true,
        estado: true,
        reset_password: true
      }
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas'
      });
    }

    // Check if user is active
    if (!user.estado) {
      return res.status(403).json({
        success: false,
        message: 'Usuario inactivo. Contacte al administrador.'
      });
    }

    // Verify password
    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas'
      });
    }

    // Update last login
    await prisma.usuario.update({
      where: { id: user.id },
      data: { ultimo_login: new Date() }
    });

    // Log access
    await prisma.logAcceso.create({
      data: {
        usuario_id: user.id,
        ip_address: req.ip || req.connection.remoteAddress || 'unknown',
        user_agent: req.headers['user-agent'] || 'unknown',
        exitoso: true
      }
    });

    // Generate JWT token
    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
        rol: user.rol
      },
      process.env.JWT_SECRET || 'tu_clave_secreta_super_segura',
      { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
    );

    // Return user data and token
    res.json({
      success: true,
      message: 'Login exitoso',
      requiresPasswordChange: user.reset_password,
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        nombre_completo: user.nombre_completo,
        rol: user.rol
      }
    });
  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Register new user (only for admins/masters)
export const register = async (req, res) => {
  try {
    const { username, password, email, nombre_completo, rol } = req.body;

    // Validate input
    if (!username || !password || !nombre_completo) {
      return res.status(400).json({
        success: false,
        message: 'Campos requeridos: username, password, nombre_completo'
      });
    }

    // Check if username exists
    const existingUser = await prisma.usuario.findUnique({
      where: { username }
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'El nombre de usuario ya existe'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(
      password,
      parseInt(process.env.BCRYPT_ROUNDS) || 12
    );

    // Create user
    const newUser = await prisma.usuario.create({
      data: {
        username,
        password_hash: hashedPassword,
        email,
        nombre_completo,
        rol: rol || 'asesor',
        estado: true,
        reset_password: true
      },
      select: {
        id: true,
        username: true,
        email: true,
        nombre_completo: true,
        rol: true
      }
    });

    res.status(201).json({
      success: true,
      message: 'Usuario creado exitosamente',
      user: newUser
    });
  } catch (error) {
    console.error('Error en registro:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear usuario',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Change password
export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Contraseña actual y nueva contraseña son requeridas'
      });
    }

    // Get user
    const user = await prisma.usuario.findUnique({
      where: { id: userId }
    });

    // Verify current password
    const validPassword = await bcrypt.compare(currentPassword, user.password_hash);
    if (!validPassword) {
      return res.status(401).json({
        success: false,
        message: 'Contraseña actual incorrecta'
      });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(
      newPassword,
      parseInt(process.env.BCRYPT_ROUNDS) || 12
    );

    // Update password
    await prisma.usuario.update({
      where: { id: userId },
      data: {
        password_hash: hashedPassword,
        reset_password: false
      }
    });

    res.json({
      success: true,
      message: 'Contraseña actualizada exitosamente'
    });
  } catch (error) {
    console.error('Error al cambiar contraseña:', error);
    res.status(500).json({
      success: false,
      message: 'Error al cambiar contraseña',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get current user
export const getCurrentUser = async (req, res) => {
  try {
    const user = await prisma.usuario.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        username: true,
        email: true,
        nombre_completo: true,
        rol: true,
        ultimo_login: true,
        creado_en: true
      }
    });

    res.json({
      success: true,
      user
    });
  } catch (error) {
    console.error('Error al obtener usuario:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener usuario',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};
