import { io } from 'socket.io-client';
import { store } from '../redux/store';
import { addNotification } from '../redux/slices/notificationSlice';

let socket = null;

export function connectSocket(userId) {
  if (socket?.connected) return socket;

  socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:3008', {
    transports: ['websocket'],
  });

  socket.on('connect', () => {
    console.log('Socket connected:', socket.id);
    socket.emit('join', userId);
  });

  socket.on('notification', (notification) => {
    store.dispatch(addNotification(notification));
  });

  socket.on('disconnect', () => console.log('Socket disconnected'));

  return socket;
}

export function disconnectSocket() {
  if (socket) { socket.disconnect(); socket = null; }
}

export function getSocket() { return socket; }
