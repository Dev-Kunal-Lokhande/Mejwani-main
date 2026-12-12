import { io } from 'socket.io-client';
import { BACKEND_BASE } from './apiBase';

const isBrowser = typeof window !== 'undefined';
const isLocalHost =
  isBrowser && ['localhost', '127.0.0.1'].includes(window.location.hostname);

const rawSocketUrl =
  import.meta.env?.VITE_SOCKET_URL ||
  (isLocalHost ? BACKEND_BASE.replace(/:(\d+)$/, ':9001') : BACKEND_BASE);

const SOCKET_URL = rawSocketUrl
  ? /^https?:\/\//i.test(rawSocketUrl)
    ? rawSocketUrl
    : `https://${rawSocketUrl}`
  : '';

const getAuthToken = () => {
  if (typeof localStorage === 'undefined') return '';
  return (
    localStorage.getItem('mejwani_admin_jwt') ||
    localStorage.getItem('mejwani_admin_token') ||
    localStorage.getItem('mejwani_token') ||
    localStorage.getItem('token') ||
    localStorage.getItem('accessToken') ||
    ''
  );
};

const hasSocketTarget = Boolean(SOCKET_URL);
const initialToken = getAuthToken();

const socket = io(SOCKET_URL || 'http://localhost:9001', {
  transports: ['polling'],
  upgrade: false,
  autoConnect: false,
  reconnection: hasSocketTarget,
  reconnectionAttempts: hasSocketTarget ? Infinity : 0,
  reconnectionDelay: 3000,
  auth: initialToken ? { token: initialToken } : undefined,
});

let lastJoinedRoomParam = null;
let joinedOnCurrentConnect = false;
let manualDisconnect = false;

const originalEmit = socket.emit;

const emitJoinRoomInternal = (roomParam) => {
  if (!roomParam || !hasSocketTarget) return;
  lastJoinedRoomParam = roomParam;

  if (!socket.connected) {
    return;
  }

  if (joinedOnCurrentConnect === roomParam) {
    return;
  }

  joinedOnCurrentConnect = roomParam;
  console.log('[SOCKET] Joined room');
  console.log('[SOCKET] Room name:', roomParam);
  originalEmit.call(socket, 'join-hotel-room', roomParam);
};

socket.emit = function (event, ...args) {
  if (event === 'join-hotel-room') {
    const roomParam = args[0];
    lastJoinedRoomParam = roomParam;

    if (!hasSocketTarget || manualDisconnect) {
      return this;
    }

    const latestToken = getAuthToken();
    if (!latestToken) {
      return this;
    }

    if (!socket.connected) {
      socket.auth = { token: latestToken };
      socket.connect();
      return this;
    }

    emitJoinRoomInternal(roomParam);
    return this;
  }

  return originalEmit.apply(this, [event, ...args]);
};

export const connectSocketForSession = (overrideToken = '') => {
  if (!hasSocketTarget) return socket;

  const activeToken = overrideToken || getAuthToken();
  if (!activeToken) {
    return socket;
  }

  manualDisconnect = false;
  socket.auth = { token: activeToken };
  socket.io.opts.reconnection = true;
  socket.io.opts.reconnectionAttempts = Infinity;

  if (!socket.connected) {
    socket.connect();
  }

  return socket;
};

export const disconnectSocketSession = () => {
  manualDisconnect = true;
  joinedOnCurrentConnect = false;
  lastJoinedRoomParam = null;
  socket.io.opts.reconnection = false;

  if (socket.connected || socket.active) {
    socket.disconnect();
  }
};

export const joinHotelRoomOnce = (roomParam) => {
  if (!roomParam) return;
  lastJoinedRoomParam = roomParam;
  if (socket.connected) {
    emitJoinRoomInternal(roomParam);
  }
};

socket.on('connect', () => {
  if (manualDisconnect) {
    socket.disconnect();
    return;
  }

  joinedOnCurrentConnect = false;
  const latestToken = getAuthToken();
  if (latestToken) {
    socket.auth = { token: latestToken };
  }

  console.log('[SOCKET] Connected');
  console.log('[SOCKET] Socket ID:', socket.id);
  console.log('[SOCKET] Connected URL:', SOCKET_URL);

  if (lastJoinedRoomParam) {
    console.log('[SOCKET] Re-joining room on connect/reconnect:', lastJoinedRoomParam);
    emitJoinRoomInternal(lastJoinedRoomParam);
  }
});

socket.on('connect_error', (error) => {
  if (manualDisconnect) return;
  console.log('[SOCKET] Connection error:', error?.message || error);
});

socket.on('disconnect', (reason) => {
  joinedOnCurrentConnect = false;
  console.log('[SOCKET] Disconnected. Reason:', reason);
});

socket.on('kot_print_acknowledged', (data) => {
  console.log('[SOCKET] Received kot_print_acknowledged', data);
});

socket.on('bill_print_acknowledged', (data) => {
  console.log('[SOCKET] Received bill_print_acknowledged', data);
});

export default socket;