import { io } from 'socket.io-client';

let socket = null;

export function getSocket() {
  if (!socket) {
    socket = io({
      path: '/socket.io',
      autoConnect: true,
      reconnection: true,
    });
  }
  return socket;
}

export function joinRooms(rooms = []) {
  const s = getSocket();
  rooms.forEach((room) => s.emit('join_room', room));
}

export function joinSessionRoom(sessionId) {
  if (!sessionId) return;
  getSocket().emit('join_session', sessionId);
}

