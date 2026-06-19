/**
 * chatSocket.js — AuraChat  Socket.IO server handler
 * Eventos: join_room, send_message, file_share, typing, stop_typing, disconnect
 */

const connectedUsers = new Map(); // socketId → { username, room }
const roomHistory    = new Map(); // room    → Message[]
const MAX_HISTORY    = 120;

module.exports = (io) => {
  io.on('connection', (socket) => {
    console.log(`🔌 [socket] conectado: ${socket.id}`);

    /* ── join_room ─────────────────────────────────────────────── */
    socket.on('join_room', ({ username, room }) => {
      const prev = connectedUsers.get(socket.id);

      // Salir de sala anterior
      if (prev?.room) {
        socket.leave(prev.room);
        broadcastUserList(prev.room);
        emitSystem(prev.room, `${prev.username} salió de la sala`);
      }

      connectedUsers.set(socket.id, { username, room });
      socket.join(room);

      // Enviar historial de la sala al usuario que entra
      socket.emit('room_history', {
        room,
        history: roomHistory.get(room) ?? [],
      });

      // Confirmación al propio usuario
      socket.emit('joined_room', {
        room, username,
        users: getUsersInRoom(room),
      });

      // Notificar a la sala
      broadcastUserList(room);
      emitSystem(room, `${username} se unió a la sala`);
    });

    /* ── send_message ──────────────────────────────────────────── */
    socket.on('send_message', ({ room, message }) => {
      const user = connectedUsers.get(socket.id);
      if (!user) return;

      const payload = buildPayload(socket.id, user.username, {
        type: 'text', message,
      });

      pushHistory(room, payload);
      io.to(room).emit('receive_message', payload);
    });

    /* ── file_share ────────────────────────────────────────────── */
    socket.on('file_share', ({ room, fileData, fileName, fileType, fileSize }) => {
      const user = connectedUsers.get(socket.id);
      if (!user) return;

      const payload = buildPayload(socket.id, user.username, {
        type: 'file', fileData, fileName, fileType, fileSize,
      });

      pushHistory(room, payload);
      io.to(room).emit('receive_message', payload);
    });

    /* ── typing ────────────────────────────────────────────────── */
    socket.on('typing', ({ room }) => {
      const user = connectedUsers.get(socket.id);
      if (user) socket.to(room).emit('user_typing', { username: user.username });
    });

    socket.on('stop_typing', ({ room }) => {
      const user = connectedUsers.get(socket.id);
      if (user) socket.to(room).emit('user_stop_typing', { username: user.username });
    });

    /* ── disconnect ────────────────────────────────────────────── */
    socket.on('disconnect', () => {
      const user = connectedUsers.get(socket.id);
      if (!user) return;
      connectedUsers.delete(socket.id);
      broadcastUserList(user.room);
      emitSystem(user.room, `${user.username} abandonó el chat`);
      console.log(`❌ [socket] desconectado: ${user.username}`);
    });
  });

  /* ── Helpers ─────────────────────────────────────────────────── */
  function getUsersInRoom(room) {
    const list = [];
    connectedUsers.forEach((d) => { if (d.room === room) list.push(d.username); });
    return list;
  }

  function broadcastUserList(room) {
    io.to(room).emit('user_list_update', { users: getUsersInRoom(room) });
  }

  function emitSystem(room, text) {
    io.to(room).emit('system_message', {
      text, timestamp: new Date().toISOString(),
    });
  }

  function buildPayload(socketId, username, extra) {
    return {
      id: `${socketId}-${Date.now()}`,
      username,
      timestamp: new Date().toISOString(),
      ...extra,
    };
  }

  function pushHistory(room, payload) {
    if (!roomHistory.has(room)) roomHistory.set(room, []);
    const h = roomHistory.get(room);
    h.push(payload);
    if (h.length > MAX_HISTORY) h.shift();
  }
};
