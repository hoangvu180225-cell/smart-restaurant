const { Server } = require('socket.io');

let ioInstance = null;

/**
 * Initialize Socket.io on the HTTP server.
 * Rooms:
 *  - `session:<sessionId>` (collaborative group cart & table updates)
 *  - `kds` (kitchen display system)
 *  - `staff` (staff concierge & floor map)
 *  - `menu` (all guests & staff listening for out-of-stock updates)
 */
function initSocket(httpServer) {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
    },
  });

  ioInstance.on('connection', (socket) => {
    socket.on('join_session', (sessionId) => {
      if (sessionId) socket.join(`session:${sessionId}`);
    });

    socket.on('leave_session', (sessionId) => {
      if (sessionId) socket.leave(`session:${sessionId}`);
    });

    socket.on('join_room', (room) => {
      if (['kds', 'staff', 'manager', 'menu'].includes(room)) {
        socket.join(room);
      }
    });

    // Collaborative group cart sync (in-memory MVP broadcast)
    socket.on('cart_sync', ({ sessionId, cart }) => {
      if (sessionId) {
        socket.to(`session:${sessionId}`).emit('cart_updated', { sessionId, cart });
      }
    });
  });

  return ioInstance;
}

function getIO() {
  return ioInstance;
}

function emitEvent(room, eventName, payload) {
  if (!ioInstance) return;
  if (room) {
    ioInstance.to(room).emit(eventName, payload);
  } else {
    ioInstance.emit(eventName, payload);
  }
}

module.exports = {
  initSocket,
  getIO,
  emitEvent,
};

