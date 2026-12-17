export const ALTERNATIVAS_COMPARE = [
  { hreflang: 'en', path: '/compare' },
  { hreflang: 'es', path: '/es/comparativa' },
  { hreflang: 'x-default', path: '/compare' },
];

const es = {
  meta: {
    title: 'Alternativa ligera a Trello, Notion y Airtable en un servidor — Forge OS',
    desc: 'Comparativa práctica de Forge OS frente a usar Trello, Notion y Airtable por separado o desplegar pilas pesadas con PostgreSQL y Redis.',
  },
  nav: {
    portada: 'Portada',
    guia: 'Guía',
    cambios: 'Cambios',
    codigo: 'Código',
    entrar: 'Entrar',
    crear: 'Crear cuenta',
    abrir: 'Abrir Forge OS',
  },
  hero: {
    titulo: 'Un espacio frente a tres suscripciones',
    entrada:
      'Forge OS reúne tablero Kanban, editor de notas por bloques, tablas dinámicas y archivos en un único proceso de Node y un archivo SQLite. Aquí tienes en qué casos sustituye bien a otras herramientas y dónde conviene elegir otra opción.',
    probar: 'Probar sin cuenta',
    volver: 'Volver a la portada',
  },
  tabla: {
    titulo: 'Comparativa práctica',
    cols: ['Aspecto', 'Forge OS', 'Trello + Notion + Airtable', 'Pilas complejas (Plane / Jira autoalojado)'],
    filas: [
      [
        'Etiquetas y enlaces',
        'Una etiqueta agrupa tareas, notas y archivos; las tareas enlazan notas.',
        'Etiquetas y búsquedas aisladas en cada aplicación.',
        'Fuerte en tickets, pero requiere otra herramienta para tablas o notas ligeras.',
      ],
      [
        'Infraestructura',
        '1 proceso Node.js y 1 archivo SQLite (corre en 1 GB de RAM).',
        'SaaS en la nube de terceros; no se autoaloja.',
        'Varios contenedores, PostgreSQL, Redis y colas de fondo.',
      ],
      [
        'Sprints y tiempo',
        'Sprints, puntos y cronómetro opcionales por espacio.',
        'Requiere complementos o planes de pago.',
        'Diseñado alrededor de flujos ágiles complejos desde el primer día.',
      ],
      [
        'Coste y licencia',
        'Licencia MIT completa, sin límite de personas ni funciones bloqueadas.',
        'Cuota mensual por usuario en cada plataforma.',
        'Community Edition o licencias comerciales por funciones.',
      ],
      [
        'Almacenamiento de archivos',
        'Local en el servidor o subida directa desde el navegador a tu Google Drive.',
        'En los servidores de cada proveedor.',
        'En almacenamiento S3 o volumen propio del servidor.',
      ],
    ],
  },
  escenarios: {
    titulo: 'Cuándo elegir Forge OS y cuándo no',
    filas: [
      [
        'Úsalo si…',
        'Tienes un equipo pequeño, un proyecto técnico o un entorno personal y quieres tablero, notas, tablas CSV/Excel y archivos bajo las mismas etiquetas.',
      ],
      [
        'Úsalo en forge-os.online si…',
        'Quieres empezar gratis hoy mismo sin montar servidor, o probarlo 30 días sin crear cuenta.',
      ],
      [
        'Autoalójalo si…',
        'Quieres guardar el archivo SQLite en tu propio VPS o máquina local y mantener copias con scripts/backup.sh.',
      ],
      [
        'Elige otra herramienta si…',
        'Necesitas cientos de editores escribiendo a la vez en la misma base de datos, flujos de aprobación tipo Jira o editores de pizarra infinita.',
      ],
    ],
  },
  pie: { docs: 'Leer guía de autoalojamiento' },
};

type TextosCompare = typeof es;

const en: TextosCompare = {
  meta: {
    title: 'Lightweight alternative to Trello, Notion and Airtable — Forge OS',
    desc: 'Practical comparison between Forge OS and splitting work across Trello, Notion, Airtable, or multi-container self-hosted stacks.',
  },
  nav: {
    portada: 'Home',
    guia: 'Docs',
    cambios: 'Changes',
    codigo: 'Code',
    entrar: 'Sign in',
    crear: 'Create account',
    abrir: 'Open Forge OS',
  },
  hero: {
    titulo: 'One workspace instead of three tools',
    entrada:
      'Forge OS combines a Kanban board, block notes editor, dynamic tables, and file storage in one Node process over one SQLite file. Here is where it fits well and where another tool makes more sense.',
    probar: 'Try it without an account',
    volver: 'Back to home',
  },
  tabla: {
    titulo: 'Side-by-side comparison',
    cols: ['Area', 'Forge OS', 'Trello + Notion + Airtable', 'Heavy stacks (self-hosted Jira / Plane)'],
    filas: [
      [
        'Shared labels and links',
        'One label filters tasks, notes, and files together; tasks link directly to notes.',
        'Labels, search, and permissions live separately in each tool.',
        'Strong issue tracking, usually paired with separate table or doc apps.',
      ],
      [
        'Infrastructure',
        '1 Node.js process and 1 SQLite file (runs on 1 GB RAM).',
        'Third-party cloud SaaS only; cannot be self-hosted.',
        'Multiple containers, PostgreSQL, Redis, and background workers.',
      ],
      [
        'Sprints and time',
        'Sprints, points, and server-side timer can be toggled per workspace.',
        'Requires add-ons or paid tiers.',
        'Built around complex agile workflows by default.',
      ],
      [
        'Pricing and license',
        'MIT licensed with every feature enabled and no per-seat fees.',
        'Per-user monthly subscription across multiple vendors.',
        'Open-core or enterprise tiers depending on SSO and features.',
      ],
      [
        'File storage',
        'Local server directory or browser-direct uploads to your Google Drive.',
        'Stored on each provider’s servers.',
        'S3-compatible object storage or server volumes.',
      ],
    ],
  },
  escenarios: {
    titulo: 'When to pick Forge OS (and when not to)',
    filas: [
      [
        'Pick it if…',
        'You run a small team, technical project, or personal setup and want tasks, notes, CSV/Excel tables, and files under shared labels.',
      ],
      [
        'Use forge-os.online if…',
        'You want to start free right away without managing a server, or test everything for 30 days with no signup.',
      ],
      [
        'Self-host it if…',
        'You want your entire workspace in a single SQLite file on your own VPS with simple backups via scripts/backup.sh.',
      ],
      [
        'Pick another tool if…',
        'You need hundreds of concurrent database writers, deep enterprise Jira workflows, or an infinite spatial whiteboard.',
      ],
    ],
  },
  pie: { docs: 'Read self-hosting guide' },
};

export function textosCompare(lang: string) {
  return lang === 'es' ? es : en;
}
