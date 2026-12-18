import path from 'path';

const EXTENSIONES_POR_MIME: Record<string, readonly string[]> = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/gif': ['.gif'],
  'image/webp': ['.webp'],
  'application/pdf': ['.pdf'],
  'text/plain': ['.txt', '.md', '.log'],
  'text/csv': ['.csv'],
  'application/zip': ['.zip'],
  'application/msword': ['.doc'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  'application/vnd.ms-excel': ['.xls'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
};

function startsWithBytes(buf: Buffer, sig: readonly number[], offset = 0): boolean {
  if (buf.length < offset + sig.length) return false;
  for (let i = 0; i < sig.length; i++) {
    if (buf[offset + i] !== sig[i]) return false;
  }
  return true;
}

function startsWithAscii(buf: Buffer, text: string, offset = 0): boolean {
  if (buf.length < offset + text.length) return false;
  return buf.subarray(offset, offset + text.length).toString('ascii') === text;
}

/**
 * Comprueba que el contenido real del archivo (magic bytes) y su extensión
 * coincidan con el MIME declarado por el cliente.
 */
export function validarContenidoSubido(
  buf: Buffer,
  mime: string,
  filename: string
): { ok: true } | { ok: false; error: string } {
  const permitidas = EXTENSIONES_POR_MIME[mime];
  if (!permitidas) return { ok: false, error: 'Unsupported file type' };

  const ext = path.extname(filename).toLowerCase();
  if (!permitidas.includes(ext)) {
    return { ok: false, error: 'File extension does not match declared file type' };
  }

  let firmaValida = false;
  switch (mime) {
    case 'image/jpeg':
      firmaValida = startsWithBytes(buf, [0xff, 0xd8, 0xff]);
      break;
    case 'image/png':
      firmaValida = startsWithBytes(buf, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
      break;
    case 'image/gif':
      firmaValida = startsWithAscii(buf, 'GIF87a') || startsWithAscii(buf, 'GIF89a');
      break;
    case 'image/webp':
      firmaValida = startsWithAscii(buf, 'RIFF', 0) && startsWithAscii(buf, 'WEBP', 8);
      break;
    case 'application/pdf':
      firmaValida = startsWithAscii(buf, '%PDF-');
      break;
    case 'application/zip':
    case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
    case 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':
      firmaValida = startsWithBytes(buf, [0x50, 0x4b, 0x03, 0x04]) || startsWithBytes(buf, [0x50, 0x4b, 0x05, 0x06]);
      break;
    case 'application/msword':
    case 'application/vnd.ms-excel':
      firmaValida = startsWithBytes(buf, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
      break;
    case 'text/plain':
    case 'text/csv':
      // Rechaza binarios disfrazados de texto plano comprobando ausencia de bytes NUL.
      firmaValida = !buf.includes(0x00);
      break;
  }

  if (!firmaValida) {
    return { ok: false, error: 'File content does not match declared file type' };
  }

  return { ok: true };
}
