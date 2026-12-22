import { io } from 'socket.io-client';

// In development Vite proxies /socket.io to the API. For a split deploy, set VITE_SERVER_URL.
export const socket = io(import.meta.env.VITE_SERVER_URL || undefined, { autoConnect: true });

export const call = (event, data) =>
  new Promise((resolve) => socket.emit(event, data, resolve));
