export const ALTERNATIVAS_DOCS = [
  { hreflang: 'en', path: '/docs' },
  { hreflang: 'es', path: '/es/docs' },
  { hreflang: 'x-default', path: '/docs' },
];

const es = {
  meta: {
    title: 'Guía de autoalojamiento y arquitectura — Forge OS',
    desc: 'Cómo instalar Forge OS en tu propio servidor con Node.js y SQLite, hacer copias de seguridad y conectar Google Drive de forma opcional.',
  },
  nav: {
    portada: 'Portada',
    cambios: 'Cambios',
    codigo: 'Código',
    entrar: 'Entrar',
    crear: 'Crear cuenta',
    abrir: 'Abrir Forge OS',
  },
  hero: {
    titulo: 'Autoalojamiento y arquitectura',
    entrada:
      'Forge OS corre como un único proceso de Node.js sobre un archivo SQLite local. No necesita Docker obligatorio, servidor de base de datos, Redis ni colas externas.',
    volver: 'Volver a la portada',
    repo: 'Ver deploy/README.md en GitHub',
  },
  secciones: [
    {
      id: 'requisitos',
      titulo: '1. Requisitos e instalación rápida',
      texto:
        'Necesitas Node 22.12 o superior y sqlite3 para las copias de seguridad. Está probado en Ubuntu 24.04 LTS sobre una instancia e2-micro de Google Cloud (1 GB de RAM y 30 GB de disco). En máquinas con 1 GB de RAM conviene añadir swap porque npm ci alcanza un pico de 744 MB y npm run build llega a 492 MB.',
      codigo:
        'git clone https://github.com/JoseSerpaCode/Forge-OS.git /opt/forge-os\ncd /opt/forge-os\nnpm ci\nnpm run build\nnode server.mjs',
    },
    {
      id: 'entorno',
      titulo: '2. Variables de entorno y zona horaria',
      texto:
        'La configuración vive fuera del directorio de despliegue (por ejemplo en /etc/forge-os.env) y los datos se guardan aparte en /var/lib/forge-os para que un despliegue nuevo nunca sobrescriba la base de datos. La variable PUBLIC_SITE_URL define la URL canónica y los enlaces OpenGraph; la variable TZ del servicio fija qué día es hoy en el servidor para los vencimientos y la foto diaria del burndown.',
      codigo:
        'NODE_ENV=production\nPORT=4321\nPUBLIC_SITE_URL=https://tu-dominio.example\nDATABASE_URL=/var/lib/forge-os/forge.db\nSTORAGE_DIR=/var/lib/forge-os/storage',
    },
    {
      id: 'datos',
      titulo: '3. SQLite, copias de seguridad y almacenamiento',
      texto:
        'Todas las tareas, notas por bloques, tablas dinámicas y permisos comparten el mismo archivo SQLite en modo WAL. Para respaldar la instancia sin detener el proceso se usa scripts/backup.sh apoyado en sqlite3. Si no conectas Google Drive, los archivos adjuntos se guardan en el directorio local configurado en STORAGE_DIR.',
      codigo: './scripts/backup.sh',
    },
    {
      id: 'drive',
      titulo: '4. Google Drive y acceso OAuth opcionales',
      texto:
        'Entrar con Google o GitHub y conectar Google Drive son opcionales. Al usar Drive, el navegador sube los bytes directamente a Google sin pasar por tu servidor Node; el permiso solicitado es drive.file (Forge OS solo ve las carpetas y archivos que él mismo crea) y el token de refresco se cifra en disco con AES-256.',
      codigo: '',
    },
  ],
  comparativa: {
    titulo: 'Cuándo encaja Forge OS',
    filas: [
      ['Alternativa ligera a', 'Trello, Notion, Airtable y herramientas de sprints en equipos pequeños o proyectos personales.'],
      ['Infraestructura', 'Un proceso Node y un archivo SQLite, frente a pilas con PostgreSQL, Redis y varios contenedores.'],
      ['Coste y licencia', 'Licencia MIT completa, sin funciones bloqueadas ni cuotas por usuario.'],
      ['Límite de diseño', 'Pensado para equipos pequeños o medianos en un solo servidor; no está diseñado para escritura distribuida de cientos de usuarios simultáneos.'],
    ],
  },
};

type TextosDocs = typeof es;

const en: TextosDocs = {
  meta: {
    title: 'Self-hosting and architecture guide — Forge OS',
    desc: 'How to install Forge OS on your own server with Node.js and SQLite, run backups, and optionally connect Google Drive.',
  },
  nav: {
    portada: 'Home',
    cambios: 'Changes',
    codigo: 'Code',
    entrar: 'Sign in',
    crear: 'Create account',
    abrir: 'Open Forge OS',
  },
  hero: {
    titulo: 'Self-hosting and architecture',
    entrada:
      'Forge OS runs as a single Node.js process over a local SQLite file. It does not require Docker, a separate database server, Redis, or external job queues.',
    volver: 'Back to home',
    repo: 'View deploy/README.md on GitHub',
  },
  secciones: [
    {
      id: 'requisitos',
      titulo: '1. Requirements and quick install',
      texto:
        'You need Node 22.12 or later and sqlite3 for backups. It is tested on Ubuntu 24.04 LTS on a Google Cloud e2-micro instance (1 GB RAM, 30 GB disk). On 1 GB RAM machines, configure swap because npm ci peaks at 744 MB and npm run build peaks at 492 MB.',
      codigo:
        'git clone https://github.com/JoseSerpaCode/Forge-OS.git /opt/forge-os\ncd /opt/forge-os\nnpm ci\nnpm run build\nnode server.mjs',
    },
    {
      id: 'entorno',
      titulo: '2. Environment variables and timezone',
      texto:
        'Keep configuration outside the deployment directory (for example in /etc/forge-os.env) and store data separately in /var/lib/forge-os so updates never overwrite the database. PUBLIC_SITE_URL sets canonical URLs and OpenGraph tags, while the process TZ environment variable controls what counts as today for due dates and daily burndown snapshots.',
      codigo:
        'NODE_ENV=production\nPORT=4321\nPUBLIC_SITE_URL=https://your-domain.example\nDATABASE_URL=/var/lib/forge-os/forge.db\nSTORAGE_DIR=/var/lib/forge-os/storage',
    },
    {
      id: 'datos',
      titulo: '3. SQLite, backups, and file storage',
      texto:
        'Tasks, block notes, dynamic tables, and workspace permissions all live in one SQLite file in WAL mode. Run scripts/backup.sh using sqlite3 to back up the database without stopping the server. When Google Drive is not connected, attachments are stored locally in STORAGE_DIR.',
      codigo: './scripts/backup.sh',
    },
    {
      id: 'drive',
      titulo: '4. Optional Google Drive and OAuth',
      texto:
        'Google or GitHub sign-in and Google Drive integration are optional. When Drive is connected, the browser uploads file bytes straight to Google without routing them through your Node server. Forge OS requests the narrow drive.file scope and encrypts the refresh token at rest with AES-256.',
      codigo: '',
    },
  ],
  comparativa: {
    titulo: 'Where Forge OS fits',
    filas: [
      ['Lightweight alternative to', 'Trello, Notion, Airtable, and sprint trackers for small teams or personal workspaces.'],
      ['Infrastructure', 'One Node process and one SQLite file, instead of PostgreSQL, Redis, and multi-container stacks.'],
      ['Cost and license', 'MIT licensed with every feature unlocked and no per-seat fees.'],
      ['Design boundary', 'Built for small to medium teams on a single server; not intended for distributed high-concurrency writes across hundreds of simultaneous editors.'],
    ],
  },
};

export function textosDocs(lang: string) {
  return lang === 'es' ? es : en;
}
