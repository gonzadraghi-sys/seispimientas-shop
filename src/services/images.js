// src/services/images.js — Busca la imagen de un producto en uploads
// Mapea nombre normalizado de producto → ruta real del archivo

const RUTAS = {
  // ── Fideos al huevo (Pastas Largas) ──
  'mix de papardelle':              'Fideos al huevo/Mix de papardelle.jpg',
  'mix de spaghetti':               'Fideos al huevo/Mix de spaghettis.jpg',
  'mix de tallarines':              'Fideos al huevo/Mix de tallarines.jpg',
  'papardelle':                     'Fideos al huevo/Papardelle al huevo.jpg',
  'papardelle espinaca':            'Fideos al huevo/Papardelle de espinaca.jpg',
  'papardelle morron':              'Fideos al huevo/Papardelle de morron.jpg',
  'pappardelle':                    'Fideos al huevo/Papardelle al huevo.jpg',
  'spaghetti':                      'Fideos al huevo/Spaghetti al huevo.jpg',
  'spaghetti espinaca':             'Fideos al huevo/Spaghetti de espinaca.jpg',
  'tallarines':                     'Fideos al huevo/Tallarines al huevo.jpg',
  'tallarines al huevo':            'Fideos al huevo/Tallarines al huevo.jpg',
  'tallarines espinaca':            'Fideos al huevo/Tallarines de espinaca.jpg',
  'tallarines morron':              'Fideos al huevo/Tallarines de morron.jpg',
  'fideos tinta de calamar':        'Fideos al huevo/Tallarines con tinta de calamar.jpg',

  // ── Lasaña ──
  'lasagna':                        'Lasaña/Lasaña.jpg',
  'lasagna jamon y queso con salsa blanca y crema':  'Lasaña/Lasaña.jpg',
  'lasagna jamon y queso con salsa bolognesa':       'Lasaña/Lasaña.jpg',
  'lasagna jamon y queso con salsa filetto':         'Lasaña/Lasaña.jpg',

  // ── Ñoquis ──
  'noqui espinaca':                 'Ñoquis/Ñoquis de espinaca.jpg',
  'noqui papa':                     'Ñoquis/Ñoquis de papa.jpg',
  'noquis de espinaca':             'Ñoquis/Ñoquis de espinaca.jpg',
  'noquis de papa':                 'Ñoquis/Ñoquis de papa.jpg',

  // ── Ravioles ──
  'ravioles calabaza y muzzarella': 'Ravioles/Calabaza y muzzarella.jpg',
  'ravioles carne braseada':        'Ravioles/Carne braseada.jpg',
  'ravioles cerdo braseado':        'Ravioles/Cerdo braseado.jpg',
  'ravioles pollo braseado':        'Ravioles/Pollo braseado.jpg',
  'ravioles ricota y jamon':        'Ravioles/Ricota y jamon.png',
  'ravioles ricota y nuez':         'Ravioles/Ricota y nuez.jpg',
  'ravioles verdura':               'Ravioles/Verdura.jpg',

  // ── Salsas ──
  'salsa blanca y crema':           'Salsas/Salsa blanca.jpg',
  'salsa bolognesa':                'Salsas/Salsa bolognesa.jpg',
  'salsa con albondigas':           'Salsas/Salsa con albondigas.jpg',
  'salsa filetto':                  'Salsas/Salsa fileto.jpg',

  // ── Sorrentinos ──
  'sorrentinos 4 quesos':                    'Sorrentinos/4 quesos-.jpg',
  'sorrentinos 4 quesos con roquefort':      'Sorrentinos/4 Quesos y roquefort-.jpg',
  'sorrentinos calabaza muzzarella y roquefort': 'Sorrentinos/Calabaza y muzzarella con roquefort-.png',
  'sorrentinos calabaza y muzzarella':       'Sorrentinos/calabaza-.jpg',
  'sorrentinos capresse':                    'Sorrentinos/Sorrentinos de capresse-.jpg',
  'sorrentinos jamon y muzzarella':          'Sorrentinos/jamon y muzarella-.jpg',
  'sorrentinos jamon y queso':               'Sorrentinos/jamon y muzarella-.jpg',
  'sorrentinos ricota jamon':                'Sorrentinos/ricota y jamon-.jpg',
  'sorrentinos ricota y nuez':               'Sorrentinos/ricota y nuez.jpg',
  'sorrentinos verdura':                     'Sorrentinos/verdura-.jpg',
  'sorrentinos verdura y nuez':              'Sorrentinos/Verdura con nuez.png',

  // ── Sorrentinos Premium ──
  'sorrentinos jamon crudo rucula y parmesano':   'Sorrentinos Premium/Jamon crudo rucula y parmesano.jpg',
  'sorrentinos osobuco braseado al malbec':        'Sorrentinos Premium/Osobuco braseado.jpg',
  'sorrentinos panceta esparragos y parmesano':    'Sorrentinos Premium/Panceta esparragos y parmesano.jpg',
  'sorrentinos salmon blanco y rosado con tinta de calamar': 'Sorrentinos Premium/Salmon.jpg',

  // ── Queso ──
  'queso rallado reggianito':       'Quesos/Queso.jpg',

  // ── Sin imagen ──
  'canelones de carne': null,
  'capeletis de ricota': null,
  'ravioles ricota y espinaca': null,
};

function normalizar(str) {
  if (!str) return '';
  return str
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function nombreGenerado(producto) {
  if (!producto?.nombre) return null;
  const base = producto.nombre
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50);
  return `${producto.id.slice(0, 8)}-${base}.jpg`;
}

export function getImagenUrl(producto) {
  if (!producto?.nombre) return null;

  // 1. Buscar en fotos reales (mapeo manual)
  const key = normalizar(producto.nombre);
  const ruta = RUTAS[key];
  if (ruta) return '/uploads/productos/' + encodeURI(ruta);

  // 2. Buscar en imágenes generadas por IA
  const gen = nombreGenerado(producto);
  if (gen) return '/uploads/productos_generadas/' + gen;

  return null;
}
