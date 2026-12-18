import { describe, it, expect, vi } from 'vitest';
import { zipSync, strToU8 } from 'fflate';
import { validarContenidoSubido } from '../src/lib/magicBytes';
import { validateImageUrl } from '../src/lib/accountValidation';
import { leerXlsx } from '../src/lib/xlsx';
import { setupSockets } from '../src/lib/sockets.mjs';

describe('endurecimiento de subidas (magic bytes y extensión)', () => {
  it('rechaza HTML o PHP disfrazados con Content-Type de imagen', () => {
    const html = Buffer.from('<script>alert(1)</script>');
    expect(validarContenidoSubido(html, 'image/png', 'foto.png').ok).toBe(false);
    expect(validarContenidoSubido(html, 'image/jpeg', 'bob.php.jpg').ok).toBe(false);
  });

  it('rechaza extensión que no corresponde al tipo declarado', () => {
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
    expect(validarContenidoSubido(png, 'image/png', 'payload.html').ok).toBe(false);
    expect(validarContenidoSubido(png, 'image/png', 'avatar.png').ok).toBe(true);
  });

  it('rechaza binarios con byte NUL disfrazados de texto plano', () => {
    const binario = Buffer.from([0x4d, 0x5a, 0x00, 0x01]);
    expect(validarContenidoSubido(binario, 'text/plain', 'notas.txt').ok).toBe(false);
    expect(validarContenidoSubido(Buffer.from('hola mundo'), 'text/plain', 'notas.txt').ok).toBe(true);
  });

  it('acepta JPEG, GIF, WEBP, PDF y XLSX con cabecera real', () => {
    expect(validarContenidoSubido(Buffer.from([0xff, 0xd8, 0xff, 0xe0]), 'image/jpeg', 'foto.jpg').ok).toBe(true);
    expect(validarContenidoSubido(Buffer.from('GIF89a...'), 'image/gif', 'anim.gif').ok).toBe(true);
    expect(validarContenidoSubido(Buffer.from('RIFF\x00\x00\x00\x00WEBP'), 'image/webp', 'a.webp').ok).toBe(true);
    expect(validarContenidoSubido(Buffer.from('%PDF-1.7\n'), 'application/pdf', 'doc.pdf').ok).toBe(true);
    expect(
      validarContenidoSubido(
        Buffer.from([0x50, 0x4b, 0x03, 0x04]),
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'tabla.xlsx'
      ).ok
    ).toBe(true);
  });
});

describe('validación de URL de imagen de perfil', () => {
  it('bloquea data:image/svg+xml sin importar mayúsculas ni espacios', () => {
    for (const bad of [
      'data:image/svg+xml;base64,PHN2Zz4=',
      'data:image/SVG+XML;base64,PHN2Zz4=',
      ' DATA:IMAGE/Svg+Xml;utf8,<svg/>',
      'javascript:alert(1)',
    ]) {
      expect(validateImageUrl(bad, 'Avatar').ok, bad).toBe(false);
    }
  });

  it('acepta fuentes válidas de imagen', () => {
    expect(validateImageUrl('data:image/png;base64,AAAA', 'Avatar').ok).toBe(true);
    expect(validateImageUrl('/api/storage/123-avatar.png', 'Avatar').ok).toBe(true);
    expect(validateImageUrl('', 'Avatar').ok).toBe(true);
  });
});

describe('protección de leerXlsx contra traversal y zip bomb', () => {
  it('ignora rutas con .. en las relaciones internas del xlsx', () => {
    const zip = zipSync({
      'xl/workbook.xml': strToU8('<workbook><sheets><sheet name="Hoja1" r:id="rId1"/></sheets></workbook>'),
      'xl/_rels/workbook.xml.rels': strToU8('<Relationships><Relationship Id="rId1" Target="../../secret.xml"/></Relationships>'),
      'secret.xml': strToU8('<worksheet><sheetData><row><c><v>1</v></c></row></sheetData></worksheet>'),
    });
    expect(() => leerXlsx(zip)).toThrow('no_xlsx');
  });

  it('rechaza archivos xlsx cuyo contenido XML supera el tope descomprimido', () => {
    const enorme = 'A'.repeat(21 * 1024 * 1024);
    const zip = zipSync({
      'xl/workbook.xml': strToU8('<workbook><sheets><sheet name="Hoja1" r:id="rId1"/></sheets></workbook>'),
      'xl/_rels/workbook.xml.rels': strToU8('<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/></Relationships>'),
      'xl/worksheets/sheet1.xml': strToU8(`<worksheet>${enorme}</worksheet>`),
    });
    expect(() => leerXlsx(zip)).toThrow('no_xlsx');
  });
});

describe('resiliencia de WebSockets en sockets.mjs', () => {
  it('no lanza excepción ante payload null en send_message y cierra sockets revocados', () => {
    const handlers: Record<string, Function> = {};
    const s1 = {
      userId: 'u1',
      sessionId: 'sess-old',
      rooms: new Set(['u1']),
      join: vi.fn(),
      disconnect: vi.fn(),
      on: vi.fn((ev: string, fn: Function) => {
        handlers[ev] = fn;
      }),
    };
    const s2 = {
      userId: 'u1',
      sessionId: 'sess-keep',
      rooms: new Set(['u1']),
      join: vi.fn(),
      disconnect: vi.fn(),
      on: vi.fn(),
    };
    let onConn: Function = () => {};
    const ioMock = {
      use: vi.fn(),
      on: vi.fn((ev: string, fn: Function) => {
        if (ev === 'connection') onConn = fn;
      }),
      to: vi.fn(() => ({ emit: vi.fn() })),
      sockets: { sockets: new Map([['1', s1], ['2', s2]]) },
    };

    setupSockets(ioMock as any);
    onConn(s1);

    expect(() => handlers['send_message'](null)).not.toThrow();
    expect(() => handlers['send_message'](123)).not.toThrow();
    expect(() => handlers['join_channel'](null)).not.toThrow();

    (process.emit as any)('user_sessions_revoked', { userId: 'u1', keepSessionId: 'sess-keep' });
    expect(s1.disconnect).toHaveBeenCalledWith(true);
    expect(s2.disconnect).not.toHaveBeenCalled();
  });
});
