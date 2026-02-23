// demo.controller.js
// Genera o elimina datos de demostración — Seguridad Electrónica
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();
const DEMO_TAG = 'DEMO_DATA'; // marcador en campo "notas" / "descripcion"

// ══════════════════════════════════════════════════════════════════
//  DATOS DE DEMOSTRACIÓN — SEGURIDAD ELECTRÓNICA
// ══════════════════════════════════════════════════════════════════

const CATEGORIAS = [
  { nombre: 'Cámaras CCTV [Demo]',            descripcion: 'Cámaras IP, análogas, DVR y NVR para videovigilancia' },
  { nombre: 'Control de Acceso [Demo]',        descripcion: 'Controladoras, lectores biométricos, cerraduras y barreras' },
  { nombre: 'Alarmas y Detección [Demo]',      descripcion: 'Paneles de alarma, sensores PIR, detectores y sirenas' },
  { nombre: 'Comunicaciones [Demo]',           descripcion: 'Radios portátiles VHF/UHF, repetidores y accesorios' },
  { nombre: 'Energía y UPS [Demo]',            descripcion: 'UPS online, fuentes reguladas, baterías y distribución 12V' },
  { nombre: 'Cableado Estructurado [Demo]',    descripcion: 'Cable coaxial, UTP, conectores, canaletas, patch panels y racks' },
];

const PROVEEDORES = [
  { nombre: 'Hikvision Venezuela CA [Demo]',       contacto: 'Ing. Salazar',     telefono: '0212-555-0110', email: 'ventas@hikvision.demo',   ciudad: 'Caracas',    pais: 'Venezuela' },
  { nombre: 'Dahua Technology Venezuela [Demo]',   contacto: 'Lic. Bracho',      telefono: '0261-555-0220', email: 'info@dahua.demo',          ciudad: 'Maracaibo',  pais: 'Venezuela' },
  { nombre: 'Hanwha Vision CA [Demo]',             contacto: 'Ing. Querales',    telefono: '0241-555-0330', email: 'pedidos@hanwha.demo',      ciudad: 'Valencia',   pais: 'Venezuela' },
  { nombre: 'Paradox Security Systems [Demo]',     contacto: 'Sr. Torrealba',    telefono: '0212-555-0440', email: 'compras@paradox.demo',     ciudad: 'Caracas',    pais: 'Venezuela' },
  { nombre: 'CableSystem CA [Demo]',               contacto: 'Dra. Indriago',    telefono: '0243-555-0550', email: 'admin@cablesystem.demo',   ciudad: 'Maturín',    pais: 'Venezuela' },
];

const CLIENTES = [
  { nombre: 'Corporación Minerva CA [Demo]',        telefono: '0212-100-1001', email: 'compras@minerva.demo',    ciudad: 'Caracas',      tipo_cliente: 'empresa'    },
  { nombre: 'Universidad Central [Demo]',            telefono: '0212-100-1002', email: 'proveed@uc.demo',         ciudad: 'Caracas',      tipo_cliente: 'gobierno'   },
  { nombre: 'Supermercados El Rey [Demo]',           telefono: '0261-100-1003', email: 'logist@elrey.demo',       ciudad: 'Maracaibo',    tipo_cliente: 'empresa'    },
  { nombre: 'Clínica Santa Rosa [Demo]',             telefono: '0241-100-1004', email: 'admin@santarosa.demo',    ciudad: 'Valencia',     tipo_cliente: 'empresa'    },
  { nombre: 'Carlos Fernández [Demo]',               telefono: '0414-555-2001', email: 'cfernandez@gmail.demo',   ciudad: 'Caracas',      tipo_cliente: 'particular' },
  { nombre: 'María González [Demo]',                 telefono: '0424-555-2002', email: 'mgonzalez@hotmail.demo',  ciudad: 'Valencia',     tipo_cliente: 'particular' },
  { nombre: 'Alcaldía Municipio Libertador [Demo]',  telefono: '0212-100-1005', email: 'tec@alcaldia.demo',       ciudad: 'Caracas',      tipo_cliente: 'gobierno'   },
  { nombre: 'Constructora Horizonte [Demo]',         telefono: '0414-100-1006', email: 'sistemas@horizonte.demo', ciudad: 'Maturín',      tipo_cliente: 'empresa'    },
  { nombre: 'Pedro Urdaneta [Demo]',                 telefono: '0416-555-2003', email: 'purdaneta@yahoo.demo',    ciudad: 'Maracaibo',    tipo_cliente: 'particular' },
  { nombre: 'Farmacia San Jorge [Demo]',             telefono: '0424-100-1007', email: 'dpto@sanjorge.demo',      ciudad: 'Barquisimeto', tipo_cliente: 'empresa'    },
];

const ASESORES = [
  { nombre: 'García Rodríguez, Luis Eduardo',    username: 'demo.luis.garcia',      email: 'l.garcia@demo.ultra'      },
  { nombre: 'Martínez Pérez, Ana Sofía',          username: 'demo.ana.martinez',     email: 'a.martinez@demo.ultra'    },
  { nombre: 'López Vásquez, Jorge Andrés',        username: 'demo.jorge.lopez',      email: 'j.lopez@demo.ultra'       },
  { nombre: 'Rodríguez Méndez, Carmen Elena',     username: 'demo.carmen.rodriguez', email: 'c.rodriguez@demo.ultra'   },
  { nombre: 'Hernández Blanco, Miguel Ángel',     username: 'demo.miguel.hernandez', email: 'm.hernandez@demo.ultra'   },
  { nombre: 'Torres Castillo, Valentina',         username: 'demo.valentina.torres', email: 'v.torres@demo.ultra'      },
  { nombre: 'Ramírez Suárez, Orlando José',       username: 'demo.orlando.ramirez',  email: 'o.ramirez@demo.ultra'     },
  { nombre: 'Sánchez Mora, Gabriela Isabel',      username: 'demo.gabriela.sanchez', email: 'g.sanchez@demo.ultra'     },
  { nombre: 'Flores Quintero, Ricardo Antonio',   username: 'demo.ricardo.flores',   email: 'r.flores@demo.ultra'      },
  { nombre: 'Jiménez Salcedo, Patricia Lisbeth',  username: 'demo.patricia.jimenez', email: 'p.jimenez@demo.ultra'     },
  { nombre: 'Ríos Peralta, Andrés Elías',         username: 'demo.andres.rios',      email: 'a.rios@demo.ultra'        },
  { nombre: 'Vargas Ochoa, Mariana del Valle',    username: 'demo.mariana.vargas',   email: 'm.vargas@demo.ultra'      },
];

// ── 40 artículos de Seguridad Electrónica distribuidos en 6 categorías ──
function generarArticulos(cats, provs) {
  const [cctv, acceso, alarma, radio, energia, cabling] = cats;
  const [hik, dahua, hanwha, paradox, cablesys] = provs;

  return [
    // ═══ Cámaras CCTV (8) ════════════════════════════════════════
    { sku:'DEMO-CC-001', nombre:'Cámara IP Domo 4MP PoE DS-2CD2143G2',          categoria_id: cctv.id,    proveedor_id: hik.id,      precio_compra: 65,   precio_venta: 98,    stock: 20, nivel_minimo: 5  },
    { sku:'DEMO-CC-002', nombre:'Cámara IP Bullet 4K PoE DS-2CD2T83G2',         categoria_id: cctv.id,    proveedor_id: hik.id,      precio_compra: 95,   precio_venta: 145,   stock: 15, nivel_minimo: 4  },
    { sku:'DEMO-CC-003', nombre:'Cámara IP PTZ 2MP 25x Zoom IPC-6222-X25',      categoria_id: cctv.id,    proveedor_id: dahua.id,    precio_compra: 285,  precio_venta: 430,   stock: 5,  nivel_minimo: 2  },
    { sku:'DEMO-CC-004', nombre:'Cámara Análoga HD-TVI 2MP Domo',               categoria_id: cctv.id,    proveedor_id: hanwha.id,   precio_compra: 28,   precio_venta: 44,    stock: 30, nivel_minimo: 8  },
    { sku:'DEMO-CC-005', nombre:'DVR Turbo HD 8 Canales 4K DS-7208HUHI-K2',    categoria_id: cctv.id,    proveedor_id: hik.id,      precio_compra: 145,  precio_venta: 215,   stock: 10, nivel_minimo: 3  },
    { sku:'DEMO-CC-006', nombre:'DVR Turbo HD 16 Canales 1080p',                categoria_id: cctv.id,    proveedor_id: dahua.id,    precio_compra: 185,  precio_venta: 275,   stock: 8,  nivel_minimo: 2  },
    { sku:'DEMO-CC-007', nombre:'NVR 8 Canales 4K PoE DS-7608NI-K2/8P',        categoria_id: cctv.id,    proveedor_id: hik.id,      precio_compra: 220,  precio_venta: 330,   stock: 7,  nivel_minimo: 2  },
    { sku:'DEMO-CC-008', nombre:'Disco Duro 4TB WD Purple CCTV WD40PURZ',      categoria_id: cctv.id,    proveedor_id: hik.id,      precio_compra: 85,   precio_venta: 128,   stock: 20, nivel_minimo: 5  },

    // ═══ Control de Acceso (8) ════════════════════════════════════
    { sku:'DEMO-CA-001', nombre:'Controladora de Acceso 2 Puertas TCP/IP',      categoria_id: acceso.id,  proveedor_id: hik.id,      precio_compra: 120,  precio_venta: 180,   stock: 10, nivel_minimo: 3  },
    { sku:'DEMO-CA-002', nombre:'Lector de Tarjetas RFID 125KHz Wiegand',       categoria_id: acceso.id,  proveedor_id: dahua.id,    precio_compra: 22,   precio_venta: 36,    stock: 30, nivel_minimo: 8  },
    { sku:'DEMO-CA-003', nombre:'Lector Biométrico Huella + Tarjeta DS-K1T501', categoria_id: acceso.id,  proveedor_id: hik.id,      precio_compra: 75,   precio_venta: 115,   stock: 15, nivel_minimo: 4  },
    { sku:'DEMO-CA-004', nombre:'Cerradura Electromagnética 600 lbs 12/24VDC',  categoria_id: acceso.id,  proveedor_id: dahua.id,    precio_compra: 35,   precio_venta: 56,    stock: 20, nivel_minimo: 5  },
    { sku:'DEMO-CA-005', nombre:'Pulsador de Salida sin Contacto',               categoria_id: acceso.id,  proveedor_id: cablesys.id, precio_compra: 8,    precio_venta: 14,    stock: 50, nivel_minimo: 12 },
    { sku:'DEMO-CA-006', nombre:'Tarjetas Proximidad 125KHz (Pack 50 unidades)', categoria_id: acceso.id,  proveedor_id: cablesys.id, precio_compra: 15,   precio_venta: 26,    stock: 25, nivel_minimo: 5  },
    { sku:'DEMO-CA-007', nombre:'Intercomunicador IP Video 7" DS-KH6320-WTE1',  categoria_id: acceso.id,  proveedor_id: hik.id,      precio_compra: 110,  precio_venta: 168,   stock: 8,  nivel_minimo: 2  },
    { sku:'DEMO-CA-008', nombre:'Barrera Vehicular Brazo Recto 4 Metros',        categoria_id: acceso.id,  proveedor_id: dahua.id,    precio_compra: 380,  precio_venta: 570,   stock: 3,  nivel_minimo: 1  },

    // ═══ Alarmas y Detección (7) ══════════════════════════════════
    { sku:'DEMO-AL-001', nombre:'Panel de Alarma 8 Zonas Paradox SP65',         categoria_id: alarma.id,  proveedor_id: paradox.id,  precio_compra: 85,   precio_venta: 128,   stock: 12, nivel_minimo: 3  },
    { sku:'DEMO-AL-002', nombre:'Panel de Alarma 32 Zonas Paradox MG5050+',     categoria_id: alarma.id,  proveedor_id: paradox.id,  precio_compra: 145,  precio_venta: 218,   stock: 8,  nivel_minimo: 2  },
    { sku:'DEMO-AL-003', nombre:'Sensor de Movimiento PIR Dual Tec 15m',        categoria_id: alarma.id,  proveedor_id: paradox.id,  precio_compra: 18,   precio_venta: 29,    stock: 40, nivel_minimo: 10 },
    { sku:'DEMO-AL-004', nombre:'Sensor Magnético de Apertura Puerta/Ventana',  categoria_id: alarma.id,  proveedor_id: paradox.id,  precio_compra: 6,    precio_venta: 11,    stock: 60, nivel_minimo: 15 },
    { sku:'DEMO-AL-005', nombre:'Sirena de Exterior 30W Flash Antiespuma',      categoria_id: alarma.id,  proveedor_id: paradox.id,  precio_compra: 25,   precio_venta: 40,    stock: 20, nivel_minimo: 5  },
    { sku:'DEMO-AL-006', nombre:'Detector de Humo Fotoeléctrico 12/24VDC',     categoria_id: alarma.id,  proveedor_id: paradox.id,  precio_compra: 12,   precio_venta: 20,    stock: 35, nivel_minimo: 8  },
    { sku:'DEMO-AL-007', nombre:'Teclado LCD para Panel Paradox K636',          categoria_id: alarma.id,  proveedor_id: paradox.id,  precio_compra: 35,   precio_venta: 56,    stock: 18, nivel_minimo: 4  },

    // ═══ Comunicaciones (5) ═══════════════════════════════════════
    { sku:'DEMO-CM-001', nombre:'Radio Portátil VHF 16 Canales 5W IP54',        categoria_id: radio.id,   proveedor_id: hanwha.id,   precio_compra: 95,   precio_venta: 145,   stock: 12, nivel_minimo: 3  },
    { sku:'DEMO-CM-002', nombre:'Radio Portátil UHF 16 Canales 5W con VOX',     categoria_id: radio.id,   proveedor_id: hanwha.id,   precio_compra: 120,  precio_venta: 180,   stock: 10, nivel_minimo: 3  },
    { sku:'DEMO-CM-003', nombre:'Repetidor VHF/UHF 25W Base Motorola',          categoria_id: radio.id,   proveedor_id: hanwha.id,   precio_compra: 280,  precio_venta: 425,   stock: 4,  nivel_minimo: 1  },
    { sku:'DEMO-CM-004', nombre:'Micrófono Parlante para Radio Portátil',       categoria_id: radio.id,   proveedor_id: hanwha.id,   precio_compra: 15,   precio_venta: 26,    stock: 25, nivel_minimo: 6  },
    { sku:'DEMO-CM-005', nombre:'Batería de Reemplazo Li-Ion 2200mAh Radio',    categoria_id: radio.id,   proveedor_id: hanwha.id,   precio_compra: 22,   precio_venta: 36,    stock: 20, nivel_minimo: 5  },

    // ═══ Energía y UPS (6) ════════════════════════════════════════
    { sku:'DEMO-EN-001', nombre:'UPS Online 1000VA/700W Forza SL-1001UL',       categoria_id: energia.id, proveedor_id: cablesys.id, precio_compra: 115,  precio_venta: 175,   stock: 10, nivel_minimo: 3  },
    { sku:'DEMO-EN-002', nombre:'UPS Online 2000VA/1400W Forza SL-2001UL',      categoria_id: energia.id, proveedor_id: cablesys.id, precio_compra: 195,  precio_venta: 290,   stock: 6,  nivel_minimo: 2  },
    { sku:'DEMO-EN-003', nombre:'Fuente Regulada 12V 5A Para CCTV',             categoria_id: energia.id, proveedor_id: cablesys.id, precio_compra: 18,   precio_venta: 29,    stock: 30, nivel_minimo: 8  },
    { sku:'DEMO-EN-004', nombre:'Caja Distribución 9 Salidas 12V 5A CCTV',      categoria_id: energia.id, proveedor_id: cablesys.id, precio_compra: 22,   precio_venta: 36,    stock: 20, nivel_minimo: 5  },
    { sku:'DEMO-EN-005', nombre:'Batería Seca AGM 12V 7Ah UPS/Alarma',          categoria_id: energia.id, proveedor_id: cablesys.id, precio_compra: 14,   precio_venta: 23,    stock: 40, nivel_minimo: 10 },
    { sku:'DEMO-EN-006', nombre:'Regulador Automático de Voltaje 1500VA',        categoria_id: energia.id, proveedor_id: cablesys.id, precio_compra: 65,   precio_venta: 99,    stock: 12, nivel_minimo: 3  },

    // ═══ Cableado Estructurado (6) ════════════════════════════════
    { sku:'DEMO-CE-001', nombre:'Cable Coaxial RG6 BC+Cu Blindado (Rollo 305m)',categoria_id: cabling.id, proveedor_id: cablesys.id, precio_compra: 55,   precio_venta: 85,    stock: 8,  nivel_minimo: 2  },
    { sku:'DEMO-CE-002', nombre:'Cable UTP Cat5e 24AWG CMR (Rollo 305m)',       categoria_id: cabling.id, proveedor_id: cablesys.id, precio_compra: 48,   precio_venta: 74,    stock: 10, nivel_minimo: 2  },
    { sku:'DEMO-CE-003', nombre:'Conector BNC RG6 Compresión (Bolsa 50 u.)',    categoria_id: cabling.id, proveedor_id: cablesys.id, precio_compra: 8,    precio_venta: 14,    stock: 20, nivel_minimo: 4  },
    { sku:'DEMO-CE-004', nombre:'Canaleta PVC 40x25mm Gris (Tira 2m)',          categoria_id: cabling.id, proveedor_id: cablesys.id, precio_compra: 3.5,  precio_venta: 6,     stock: 50, nivel_minimo: 12 },
    { sku:'DEMO-CE-005', nombre:'Patch Panel 24 Puertos Cat5e 1U 19"',          categoria_id: cabling.id, proveedor_id: cablesys.id, precio_compra: 38,   precio_venta: 60,    stock: 8,  nivel_minimo: 2  },
    { sku:'DEMO-CE-006', nombre:'Rack Abierto de Pared 9U con Puerta y Llave',  categoria_id: cabling.id, proveedor_id: cablesys.id, precio_compra: 95,   precio_venta: 148,   stock: 5,  nivel_minimo: 1  },
  ];
}

// ══════════════════════════════════════════════════════════════════
//  POST /api/demo/generar
// ══════════════════════════════════════════════════════════════════
export const generarDemo = async (req, res) => {
  try {
    // Verificar si ya existe demo
    const yaExiste = await prisma.configuracion.findUnique({ where: { clave: 'demo_generado' } });
    if (yaExiste && yaExiste.valor === 'true') {
      return res.status(409).json({ success: false, message: 'Los datos de demostración ya existen. Bórralos primero.' });
    }

    const adminId = req.user.id;
    const passwordHash = await bcrypt.hash('Demo2024!', 10);

    // ── 1. Categorías ──
    const cats = [];
    for (const c of CATEGORIAS) {
      cats.push(await prisma.categoria.create({ data: c }));
    }

    // ── 2. Proveedores ──
    const provs = [];
    for (const p of PROVEEDORES) {
      provs.push(await prisma.proveedor.create({ data: p }));
    }

    // ── 3. Clientes ──
    const clientes = [];
    for (const c of CLIENTES) {
      clientes.push(await prisma.cliente.create({ data: c }));
    }

    // ── 4. Asesores ──
    const asesores = [];
    for (const a of ASESORES) {
      asesores.push(await prisma.usuario.create({
        data: {
          username:        a.username,
          password_hash:   passwordHash,
          email:           a.email,
          nombre_completo: a.nombre,
          rol:             'asesor',
          estado:          true,
          creado_por:      adminId,
        },
      }));
    }

    // ── 5. Artículos (40 de seguridad electrónica) ──
    const artDefs = generarArticulos(cats, provs);
    const articulos = [];
    for (const art of artDefs) {
      const creado = await prisma.articulo.create({
        data: {
          ...art,
          descripcion: DEMO_TAG,
          creado_por:  adminId,
        },
      });
      articulos.push(creado);

      // Movimiento inicial de stock
      if (art.stock > 0) {
        await prisma.movimientoInventario.create({
          data: {
            articulo_id:     creado.id,
            cantidad:        art.stock,
            tipo_movimiento: 'entrada',
            motivo:          'Stock inicial demo',
            referencia:      art.sku,
            usuario_id:      adminId,
          },
        });
      }
    }

    // ── 6. Ventas de muestra (15) ──
    const tiposVenta  = ['compra', 'leasing', 'adjudicacion'];
    const metodosPago = ['efectivo', 'tarjeta', 'transferencia'];
    const ventas = [];
    for (let i = 0; i < 15; i++) {
      const asesor   = asesores[i % asesores.length];
      const cliente  = clientes[i % clientes.length];
      const art      = articulos[i * 3 % articulos.length];
      const cant     = Math.floor(Math.random() * 3) + 1;
      const precioU  = Number(art.precio_venta);
      const subtotal = cant * precioU;
      const iva      = subtotal * 0.16;
      const total    = subtotal + iva;
      const utilidad = subtotal - cant * Number(art.precio_compra);
      const nroOrden = `VNT-DEMO-${String(i + 1).padStart(4, '0')}`;
      const fecha    = new Date(Date.now() - (14 - i) * 24 * 60 * 60 * 1000);

      ventas.push(await prisma.venta.create({
        data: {
          nro_orden:   nroOrden,
          cliente_id:  cliente.id,
          tipo_venta:  tiposVenta[i % 3],
          subtotal,
          iva,
          total,
          utilidad,
          estado:      'completada',
          metodo_pago: metodosPago[i % 3],
          vendedor_id: asesor.id,
          fecha,
          notas:       DEMO_TAG,
          detalles: {
            create: [{
              articulo_id:     art.id,
              cantidad:        cant,
              precio_unitario: precioU,
              descuento:       0,
              subtotal,
              utilidad,
            }],
          },
        },
      }));
    }

    // ── 7. Órdenes de compra de muestra (8) ──
    const estadosCompra = ['recibida', 'solicitada', 'aprobada', 'en_transito', 'recibida', 'solicitada', 'recibida', 'aprobada'];
    for (let i = 0; i < 8; i++) {
      const prov     = provs[i % provs.length];
      const art      = articulos[(i * 5 + 2) % articulos.length];
      const cant     = Math.floor(Math.random() * 10) + 5;
      const precioU  = Number(art.precio_compra);
      const subtotal = cant * precioU;
      const iva      = subtotal * 0.16;
      const total    = subtotal + iva;
      const nroOrden = `OC-DEMO-${String(i + 1).padStart(4, '0')}`;

      await prisma.ordenCompra.create({
        data: {
          nro_orden:    nroOrden,
          proveedor_id: prov.id,
          estado:       estadosCompra[i],
          subtotal,
          iva,
          total,
          notas:        DEMO_TAG,
          creado_por:   adminId,
          detalles: {
            create: [{
              articulo_id:     art.id,
              cantidad:        cant,
              precio_unitario: precioU,
              descuento:       0,
              subtotal,
            }],
          },
        },
      });
    }

    // ── 8. Marcar en configuración ──
    await prisma.configuracion.upsert({
      where:  { clave: 'demo_generado' },
      update: { valor: 'true', descripcion: new Date().toISOString() },
      create: { clave: 'demo_generado', valor: 'true', descripcion: new Date().toISOString(), categoria: 'demo' },
    });

    return res.json({
      success: true,
      message: `Demo generado: ${cats.length} categorías, ${provs.length} proveedores, ${articulos.length} artículos de seguridad electrónica, ${asesores.length} asesores, ${clientes.length} clientes, ${ventas.length} ventas, 8 órdenes de compra.`,
      data: { categorias: cats.length, proveedores: provs.length, articulos: articulos.length, asesores: asesores.length, clientes: clientes.length },
    });
  } catch (err) {
    console.error('[Demo] Error al generar:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ══════════════════════════════════════════════════════════════════
//  DELETE /api/demo/borrar
// ══════════════════════════════════════════════════════════════════
export const borrarDemo = async (req, res) => {
  try {
    const existe = await prisma.configuracion.findUnique({ where: { clave: 'demo_generado' } });
    if (!existe || existe.valor !== 'true') {
      return res.status(404).json({ success: false, message: 'No hay datos de demostración para eliminar.' });
    }

    // Borrar en orden para respetar FK
    await prisma.detalleVenta.deleteMany({ where: { venta: { notas: DEMO_TAG } } });
    await prisma.venta.deleteMany({ where: { notas: DEMO_TAG } });

    await prisma.detalleOrdenCompra.deleteMany({ where: { orden: { notas: DEMO_TAG } } });
    await prisma.ordenCompra.deleteMany({ where: { notas: DEMO_TAG } });

    // Movimientos e inventario ligados a artículos DEMO-
    await prisma.movimientoInventario.deleteMany({ where: { articulo: { sku: { startsWith: 'DEMO-' } } } });
    await prisma.ajusteInventario.deleteMany({ where: { articulo: { sku: { startsWith: 'DEMO-' } } } });
    await prisma.detalleVenta.deleteMany({ where: { articulo: { sku: { startsWith: 'DEMO-' } } } });
    await prisma.detalleOrdenCompra.deleteMany({ where: { articulo: { sku: { startsWith: 'DEMO-' } } } });
    await prisma.articulo.deleteMany({ where: { sku: { startsWith: 'DEMO-' } } });

    // Usuarios demo
    await prisma.venta.deleteMany({ where: { vendedor: { username: { startsWith: 'demo.' } } } });
    await prisma.usuario.deleteMany({ where: { username: { startsWith: 'demo.' } } });

    // Clientes, proveedores y categorías demo
    await prisma.cliente.deleteMany({ where: { nombre: { endsWith: '[Demo]' } } });
    await prisma.proveedor.deleteMany({ where: { nombre: { endsWith: '[Demo]' } } });
    await prisma.categoria.deleteMany({ where: { nombre: { endsWith: '[Demo]' } } });

    await prisma.configuracion.update({
      where: { clave: 'demo_generado' },
      data:  { valor: 'false', descripcion: `Borrado: ${new Date().toISOString()}` },
    });

    return res.json({ success: true, message: 'Todos los datos de demostración fueron eliminados correctamente.' });
  } catch (err) {
    console.error('[Demo] Error al borrar:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ══════════════════════════════════════════════════════════════════
//  GET /api/demo/estado
// ══════════════════════════════════════════════════════════════════
export const estadoDemo = async (req, res) => {
  try {
    const cfg    = await prisma.configuracion.findUnique({ where: { clave: 'demo_generado' } });
    const activo = cfg?.valor === 'true';
    return res.json({ success: true, data: { activo, fecha: cfg?.descripcion || null } });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
