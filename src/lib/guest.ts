import db from './db';
import crypto from 'crypto';
import { serializeNote } from './notes/content';

/**
 * Cuánto dura una cuenta de invitado.
 *
 * Se exporta porque la interfaz **tiene que decírselo al usuario**: una cuenta
 * que caduca en silencio y se lleva el trabajo por delante es una trampa. El
 * aviso del hub y el correo de caducidad leen de aquí, así que el número que ve
 * el visitante nunca puede desmentir al que aplica el servidor.
 */
export const GUEST_LIFETIME_DAYS = 30;
const GUEST_LIFETIME_MS = GUEST_LIFETIME_DAYS * 24 * 60 * 60 * 1000;

export type GuestSession = {
  sessionId: string;
  sysTag: string;
  expiresAt: number;
};

/**
 * Crea una cuenta de invitado con su espacio de trabajo de muestra y su sesión.
 *
 * Se llama desde `POST /api/auth/guest`, es decir, cuando alguien pulsa
 * deliberadamente «probar sin cuenta». Deja cuatro tarjetas, dos etiquetas y
 * una nota enlazada para que el tablero tenga qué probar desde el primer segundo.
 */
export function createGuestSession(lang: string = 'en'): GuestSession {
  const isEs = lang === 'es';
  const guestId = crypto.randomUUID();
  const sessionId = crypto.randomUUID();
  const wsId = crypto.randomUUID();
  const shortId = guestId.split('-')[0];
  const guestUsername = `Guest_${shortId}_${Math.floor(Math.random() * 1000)}`;
  const sysTag = `guest-${shortId}-${Math.floor(Math.random() * 1000)}`;
  const expiresAt = Date.now() + GUEST_LIFETIME_MS;
  const today = new Date().toISOString().slice(0, 10);

  const wsName = isEs ? 'Proyecto de prueba' : 'Starter workspace';
  const lblMainId = crypto.randomUUID();
  const lblDocsId = crypto.randomUUID();
  const pageId = crypto.randomUUID();
  const issueTodoId = crypto.randomUUID();
  const issueProgId = crypto.randomUUID();
  const issueReviewId = crypto.randomUUID();
  const issueDoneId = crypto.randomUUID();

  const noteTitle = isEs ? 'Guía rápida del espacio' : 'Quick workspace guide';
  const noteContent = serializeNote({
    type: 'doc',
    content: [
      {
        type: 'heading',
        attrs: { level: 2 },
        content: [{ type: 'text', text: isEs ? 'Cómo probar este espacio' : 'How to test this workspace' }],
      },
      {
        type: 'paragraph',
        content: [
          {
            type: 'text',
            text: isEs
              ? 'Esta nota comparte etiqueta con las tareas del tablero y está enlazada a una tarjeta para que veas cómo se conectan.'
              : 'This note shares a label with tasks on the board and is linked to a card so you can see how both stay connected.',
          },
        ],
      },
      {
        type: 'bulletList',
        content: [
          {
            type: 'listItem',
            content: [
              {
                type: 'paragraph',
                content: [
                  {
                    type: 'text',
                    text: isEs
                      ? 'Pulsa la tecla C en cualquier página para crear una tarea con #etiqueta o !1 de prioridad.'
                      : 'Press C on any page to quick-add a task with #label or !1 priority.',
                  },
                ],
              },
            ],
          },
          {
            type: 'listItem',
            content: [
              {
                type: 'paragraph',
                content: [
                  {
                    type: 'text',
                    text: isEs
                      ? 'Arrastra tarjetas entre columnas o abre una para iniciar el cronómetro y enlazar apuntes.'
                      : 'Drag cards across columns or open one to start the timer and link notes.',
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  });

  db.transaction(() => {
    db.prepare(
      `INSERT INTO users (id, username, password_hash, is_guest) VALUES (?, ?, ?, 1)`
    ).run(guestId, guestUsername, 'guest');

    db.prepare(
      `INSERT INTO workspaces (id, name, sys_tag, created_by) VALUES (?, ?, ?, ?)`
    ).run(wsId, wsName, sysTag, guestId);

    db.prepare(
      `INSERT INTO workspace_members (workspace_id, user_id, ws_role) VALUES (?, ?, 'owner')`
    ).run(wsId, guestId);

    db.prepare(
      `INSERT INTO labels (id, workspace_id, name, color) VALUES (?, ?, ?, ?), (?, ?, ?, ?)`
    ).run(
      lblMainId,
      wsId,
      isEs ? 'Lanzamiento' : 'Launch',
      '#FF5D00',
      lblDocsId,
      wsId,
      isEs ? 'Apuntes' : 'Notes',
      '#0091FF'
    );

    db.prepare(
      `INSERT INTO pages (id, workspace_id, title, content_json, created_by, position) VALUES (?, ?, ?, ?, ?, 1000)`
    ).run(pageId, wsId, noteTitle, noteContent, guestId);

    db.prepare(
      `INSERT INTO page_labels (page_id, label_id) VALUES (?, ?)`
    ).run(pageId, lblDocsId);

    const insIssue = db.prepare(`
      INSERT INTO issues (id, workspace_id, type, title, description, status, priority, position, reporter_id, assignee_id, due_date, done_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insIssue.run(
      issueTodoId,
      wsId,
      'task',
      isEs ? 'Pulsa C para probar el alta rápida' : 'Press C to try quick task entry',
      isEs
        ? 'Prueba escribir: Revisar entrega viernes #Lanzamiento !1'
        : 'Try typing: Review delivery friday #Launch !1',
      'todo',
      'medium',
      1000,
      guestId,
      guestId,
      null,
      null
    );

    insIssue.run(
      issueProgId,
      wsId,
      'story',
      isEs ? 'Mover esta tarjeta entre columnas' : 'Drag this card across columns',
      isEs
        ? 'También puedes abrir la tarjeta para ver su nota enlazada y ajustar la fecha.'
        : 'You can also open this card to see its linked note and adjust the due date.',
      'in_progress',
      'high',
      1000,
      guestId,
      guestId,
      today,
      null
    );

    insIssue.run(
      issueReviewId,
      wsId,
      'task',
      isEs ? 'Abrir la guía rápida en Notas' : 'Open the quick guide in Notes',
      isEs
        ? 'Edita bloques con / y menciona elementos del proyecto.'
        : 'Edit blocks with / and organize nested pages.',
      'review',
      'medium',
      1000,
      guestId,
      guestId,
      null,
      null
    );

    insIssue.run(
      issueDoneId,
      wsId,
      'task',
      isEs ? 'Espacio temporal creado por 30 días' : 'Temporary 30-day workspace created',
      isEs
        ? 'Si te registras desde el aviso superior conservas todo lo que hagas aquí.'
        : 'Sign up from the top banner anytime to keep everything you create here.',
      'done',
      'low',
      1000,
      guestId,
      guestId,
      null,
      new Date().toISOString().slice(0, 19).replace('T', ' ')
    );

    db.prepare(
      `INSERT INTO issue_labels (issue_id, label_id) VALUES (?, ?), (?, ?), (?, ?)`
    ).run(issueTodoId, lblMainId, issueProgId, lblMainId, issueReviewId, lblDocsId);

    db.prepare(
      `INSERT INTO issue_page_links (issue_id, page_id, linked_by) VALUES (?, ?, ?)`
    ).run(issueProgId, pageId, guestId);

    db.prepare(
      `INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)`
    ).run(sessionId, guestId, expiresAt);
  })();

  return { sessionId, sysTag, expiresAt };
}

/**
 * Días completos que le quedan a una sesión de invitado. Nunca negativo.
 *
 * Redondea hacia abajo a propósito: con 25 horas por delante la gente entiende
 * «queda 1 día», no 2. Redondeando hacia arriba el contador iba siempre uno por
 * encima y el aviso de «caduca hoy» no llegaba a mostrarse nunca, que es justo
 * el momento en que hace falta.
 */
export function guestDaysLeft(expiresAt: number): number {
  return Math.max(0, Math.floor((expiresAt - Date.now()) / (24 * 60 * 60 * 1000)));
}
