# 🔌 UltraInventario - API REST Completa

## 📋 Tabla de Contenidos
- [Autenticación](#autenticación)
- [Usuarios](#usuarios)
- [Artículos](#artículos)
- [Inventario](#inventario)
- [Compras](#compras)
- [Ventas](#ventas)
- [Proveedores](#proveedores)
- [Clientes](#clientes)
- [Transferencias](#transferencias)
- [Informes](#informes)
- [Configuración](#configuración)

---

## 🔐 Autenticación

### POST /api/auth/login
**Descripción:** Iniciar sesión en el sistema  
**Acceso:** Público  
**Body:**
```json
{
  "username": "string",
  "password": "string"
}