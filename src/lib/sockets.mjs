// src/lib/sockets.mjs
import { parseCookie } from 'cookie';
import db from './db.ts';
import crypto from 'crypto';

export function setupSockets(io) {
  io.use((socket, next) => {
    const cookies = parseCookie(socket.request.headers.cookie || '');
    const sessionId = cookies.forge_session;
    if (!sessionId) return next(new Error('Unauthorized'));

    // Validar Sesión en DB y Expiración
    const session = db.prepare('SELECT user_id, expires_at FROM sessions WHERE id = ?').get(sessionId);
    if (!session || session.expires_at < Date.now()) return next(new Error('Invalid session'));

    socket.userId = session.user_id;
    socket.sessionId = sessionId;
    next();
  });

  io.on('connection', (socket) => {
    // Unirse a su room personal para recibir notificaciones
    socket.join(socket.userId);
    
    socket.on('join_channel', (channelId) => {
      if (typeof channelId !== 'string' || !channelId) return;
      try {
        // 1. Validar que el channel exista y obtener el workspace_id
        const channel = db.prepare('SELECT workspace_id FROM channels WHERE id = ?').get(channelId);
        if (!channel) return;

        // 2. Validar que el usuario sea miembro del workspace (Multi-Tenant Guard)
        const isMember = db.prepare('SELECT 1 FROM workspace_members WHERE workspace_id = ? AND user_id = ?').get(channel.workspace_id, socket.userId);
        const userRec = db.prepare('SELECT is_sysadmin FROM users WHERE id = ?').get(socket.userId);

        if (isMember || (userRec && userRec.is_sysadmin === 1)) {
          socket.join(channelId);
        }
      } catch (e) {
        console.error('[SYS.WS] join_channel error', e);
      }
    });

    socket.on('send_message', (data) => {
      if (!data || typeof data !== 'object') return;
      const { channelId, content } = data;
      if (typeof channelId !== 'string' || !channelId) return;
      // Validate presence in the room
      if (!socket.rooms.has(channelId)) return;

      // Validate content is a non-empty string with length limit
      if (typeof content !== 'string' || content.trim().length === 0 || content.length > 5000) return;

      try {
        const channel = db.prepare('SELECT workspace_id FROM channels WHERE id = ?').get(channelId);
        if (!channel) return;

        const roleRow = db.prepare('SELECT ws_role FROM workspace_members WHERE workspace_id = ? AND user_id = ?').get(channel.workspace_id, socket.userId);
        const userRec = db.prepare('SELECT is_sysadmin FROM users WHERE id = ?').get(socket.userId);
        const isSysadmin = userRec && userRec.is_sysadmin === 1;

        // Un viewer o alguien sin acceso no puede escribir (revocación de sesión persistente)
        if (!isSysadmin && (!roleRow || roleRow.ws_role === 'viewer')) {
          return;
        }

        // Sanitize content to prevent stored XSS
        const safeContent = content
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#039;');

        const msgId = crypto.randomUUID();
        db.prepare('INSERT INTO messages (id, channel_id, user_id, content) VALUES (?, ?, ?, ?)').run(msgId, channelId, socket.userId, safeContent);

        io.to(channelId).emit('new_message', {
          id: msgId,
          channel_id: channelId,
          user_id: socket.userId,
          content: safeContent,
          created_at: new Date().toISOString()
        });

        if (content.includes('@Janus')) {
          process.emit('janus_mentioned', { channelId, content, userId: socket.userId });
        }
      } catch (e) {
        console.error('[SYS.WS] send_message error', e);
      }
    });
  });

  process.on('system_notification', ({ channelId, content }) => {
    const msgId = crypto.randomUUID();
    // System message user_id is hardcoded as 'system'
    try {
      db.prepare('INSERT INTO messages (id, channel_id, user_id, content) VALUES (?, ?, ?, ?)').run(msgId, channelId, 'system', content);
      
      io.to(channelId).emit('new_message', {
        id: msgId,
        channel_id: channelId,
        user_id: 'system',
        content,
        created_at: new Date().toISOString()
      });
    } catch(e) { console.error('Failed to send system notification', e) }
  });

  // Escuchar expulsiones de workspaces para matar sockets zombies
  process.on('user_removed_from_workspace', ({ userId, workspaceId }) => {
    try {
      const channels = db.prepare('SELECT id FROM channels WHERE workspace_id = ?').all(workspaceId);
      for (const [socketId, socket] of io.sockets.sockets) {
        if (socket.userId === userId) {
          channels.forEach(c => socket.leave(c.id));
          // También podemos forzar desconexión si queremos ser más estrictos, pero con sacarlo de los rooms basta.
        }
      }
    } catch(e) {}
  });

  process.on('user_sessions_revoked', ({ userId, keepSessionId }) => {
    try {
      for (const [, socket] of io.sockets.sockets) {
        if (socket.userId === userId && (!keepSessionId || socket.sessionId !== keepSessionId)) {
          socket.disconnect(true);
        }
      }
    } catch (e) {}
  });

  process.on('forge_notification', (data) => {
    // Send to specific user room
    io.to(data.userId).emit('user_notification', data);
  });
}
