import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import socket from '../services/socketClient';
import { playServiceRequestSound } from '../services/realtimeAlerts';
import { getAudioContext } from '../services/audioHelper';

const NotificationContext = createContext(null);
export const useNotifications = () => useContext(NotificationContext);

const processedRequests = new Set();
const REQUEST_TTL_MS = 30_000;

const markProcessed = (requestId) => {
  processedRequests.add(requestId);
  setTimeout(() => processedRequests.delete(requestId), REQUEST_TTL_MS);
};

const isAlreadyProcessed = (requestId) => processedRequests.has(requestId);

const isAdmin = () => !!localStorage.getItem('mejwani_admin_jwt');
const isCaptain = () =>
  !!localStorage.getItem('mejwani_captain_jwt') ||
  !!localStorage.getItem('mejwani_captain_user');

const STORAGE_KEY = 'mejwani_notifications_list';

const getToastTheme = (type) => {
  switch (type) {
    case 'ready':
      return {
        border: 'border-emerald-500/40',
        badge: 'bg-emerald-500/15 text-emerald-400',
        label: 'ORDER IS READY',
        icon: '🍽️',
      };
    case 'order':
      return {
        border: 'border-[#ff6b00]/40',
        badge: 'bg-[#ff6b00]/15 text-[#ff6b00]',
        label: 'NEW ORDER',
        icon: '🛎️',
      };
    case 'support':
      return {
        border: 'border-blue-500/40',
        badge: 'bg-blue-500/15 text-blue-400',
        label: 'SUPPORT MESSAGE',
        icon: '💬',
      };
    case 'error':
      return {
        border: 'border-red-500/40',
        badge: 'bg-red-500/15 text-red-400',
        label: 'ALERT',
        icon: '⚠️',
      };
    default:
      return {
        border: 'border-white/15',
        badge: 'bg-white/10 text-white/80',
        label: 'NOTIFICATION',
        icon: '🔔',
      };
  }
};

const renderUniformToast = (t, { type = 'info', title, message, icon }) => {
  const theme = getToastTheme(type);
  return (
    <div
      className={`${
        t.visible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
      } max-w-sm w-full bg-[#111111]/95 backdrop-blur-md border ${
        theme.border
      } rounded-2xl p-4 shadow-2xl flex items-start gap-3 transition-all duration-300 text-white`}
    >
      <div
        className={`w-9 h-9 rounded-xl flex items-center justify-center text-base shrink-0 ${theme.badge}`}
      >
        {icon || theme.icon}
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-[11px] font-black uppercase tracking-wider text-white">
          {title || theme.label}
        </p>
        <p className="text-xs text-white/75 mt-0.5 leading-snug font-medium">
          {message}
        </p>
      </div>

      <button
        type="button"
        onClick={() => toast.dismiss(t.id)}
        className="text-white/40 hover:text-white text-xs px-1.5 py-0.5 rounded-lg hover:bg-white/10 transition-colors"
      >
        ✕
      </button>
    </div>
  );
};

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications.slice(0, 30)));
    } catch {}
  }, [notifications]);

  const addNotificationItem = useCallback((item) => {
    setNotifications((prev) => {
      if (prev.some((n) => n.id === item.id)) return prev;
      return [
        {
          ...item,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          unread: true,
        },
        ...prev,
      ].slice(0, 30);
    });
  }, []);

  const markAsRead = (id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, unread: false } : n)));
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const triggerToast = useCallback(
    ({ type = 'info', title, message = '', icon, duration = 4000 } = {}) => {
      toast.custom(
        (t) => renderUniformToast(t, { type, title, message, icon }),
        {
          position: 'top-right',
          duration,
        }
      );
    },
    []
  );

  const requestQueue = useRef([]);
  const isProcessingRequest = useRef(false);

  const playChime = () => {
    const soundEnabled = localStorage.getItem('mejwani_voice_announcement_enabled') !== 'false';
    if (!soundEnabled) return;

    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      const playNote = (freq, delay, duration) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
        gain.gain.setValueAtTime(0.08, ctx.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);
        osc.start(ctx.currentTime + delay);
        osc.stop(ctx.currentTime + delay + duration);
      };

      playNote(523.25, 0, 0.4);
      playNote(659.25, 0.15, 0.6);
    } catch (e) {
      console.warn('[Realtime Alert] Play chime failed:', e);
    }
  };

  const speakText = (text) => {
    const soundEnabled = localStorage.getItem('mejwani_voice_announcement_enabled') !== 'false';
    if (!soundEnabled || !window.speechSynthesis) return;

    try {
      const speech = new SpeechSynthesisUtterance(text);
      speech.lang = 'en-US';
      speech.rate = 0.95;
      speech.pitch = 1;
      speech.volume = 1;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(speech);
    } catch (e) {
      console.warn('[Realtime Alert] Speech synthesis failed:', e);
    }
  };

  const processQueue = useRef(null);
  processQueue.current = async () => {
    if (isProcessingRequest.current || requestQueue.current.length === 0) return;

    isProcessingRequest.current = true;
    const item = requestQueue.current.shift();

    toast.custom(
      (t) =>
        renderUniformToast(t, {
          type: item.toastType || 'info',
          title: item.title,
          message: item.message,
          icon: item.icon,
        }),
      {
        position: 'top-right',
        duration: 6000,
      }
    );

    playChime();

    if (item.silentSpeech) {
      // Skip voice announcement for support messages
    } else if (item.customSpeech) {
      speakText(item.customSpeech);
    } else {
      await playServiceRequestSound(item.cleanTableName, item.requestLabel, item.extra);
    }

    isProcessingRequest.current = false;
    processQueue.current();
  };

  useEffect(() => {
    const handleCustomerRequest = (request) => {
      if (!request || !request.requestId) return;
      if (isAlreadyProcessed(request.requestId)) return;
      if (!isAdmin() && !isCaptain()) return;

      markProcessed(request.requestId);

      const tableLabel = request.tableName || String(request.tableId);
      const requestLabel = request.requestType || 'Service';
      const cleanTableName = tableLabel.replace(/^Table\s+/i, '');
      const message = `Table ${tableLabel} needs ${requestLabel}`;

      addNotificationItem({
        id: request.requestId,
        type: 'service',
        title: `Service Request — Table ${tableLabel}`,
        message: `🔔 ${message}`,
        targetRoute: '/admin/orders',
      });

      requestQueue.current.push({
        requestId: request.requestId,
        toastType: 'service',
        title: `SERVICE REQUEST — TABLE ${tableLabel}`,
        tableName: tableLabel,
        icon: '🔔',
        message,
        cleanTableName,
        requestLabel,
        extra: { itemCount: request.itemCount, itemNames: request.itemNames },
      });

      processQueue.current();
    };

    const handleCaptainOnlyRequest = (request) => {
      if (!isCaptain()) return;
      handleCustomerRequest(request);
    };

    const handleOrderReady = (payload) => {
      if (!payload) return;
      if (payload.status && payload.status !== 'READY') return;
      if (!isAdmin() && !isCaptain()) return;

      const dedupKey = `order-ready-${payload.orderId || payload.kotNumber}`;
      if (isAlreadyProcessed(dedupKey)) return;
      markProcessed(dedupKey);

      const rawName = String(payload.tableName || payload.table_name || '').trim();
      const isParcelOrder =
        payload.isParcel === true ||
        rawName.toLowerCase().includes('parcel') ||
        String(payload.kotNumber || '').toUpperCase().startsWith('PARCEL');

      let toastMsg = '';
      let speechMsg = '';
      let titleText = 'ORDER IS READY';

      if (isParcelOrder) {
        const parcelLabel = rawName || payload.kotNumber || `Parcel #${payload.orderId || ''}`;
        toastMsg = `${parcelLabel} is ready!`;
        speechMsg = `${parcelLabel} is ready.`;
      } else {
        const cleanTable = rawName.replace(/^Table\s+/i, '') || 'Table';
        toastMsg = `Table ${cleanTable} order is ready!`;
        speechMsg = `Table ${cleanTable} order is ready.`;
      }

      addNotificationItem({
        id: dedupKey,
        type: 'ready',
        title: titleText,
        message: toastMsg,
        targetRoute: '/admin/orders',
      });

      requestQueue.current.push({
        requestId: dedupKey,
        toastType: 'ready',
        title: titleText,
        tableName: rawName,
        icon: isParcelOrder ? '🛍️' : '🍽️',
        message: toastMsg,
        customSpeech: speechMsg,
      });

      processQueue.current();
    };

    const handleNewOrder = (payload) => {
      if (!payload) return;
      if (!isAdmin() && !isCaptain()) return;

      const dedupKey = `new-order-${payload.orderId || Date.now()}`;
      if (isAlreadyProcessed(dedupKey)) return;
      markProcessed(dedupKey);

      const tName = payload.tableCode || payload.tableName || 'Table';

      addNotificationItem({
        id: dedupKey,
        type: 'order',
        title: `New Order — Table ${tName}`,
        message: `New Order received from Table ${tName}!`,
        targetRoute: '/admin/orders',
      });

      requestQueue.current.push({
        requestId: dedupKey,
        toastType: 'order',
        title: 'NEW ORDER RECEIVED',
        tableName: tName,
        icon: '🛎️',
        message: `New Order received from Table ${tName}!`,
        customSpeech: `New order received from Table ${tName}.`,
      });

      processQueue.current();
    };

    const handleSupportEvent = (ticket, eventLabel = 'Support Ticket') => {
      if (!ticket) return;
      if (!isAdmin()) return;

      const ticketNum = ticket.ticket_number || (ticket.id ? `SUP-${1000 + ticket.id}` : 'SUP');
      const dedupKey = `support-${ticket.id || ticketNum}-${ticket.status || 'open'}-${ticket.updated_at || ticket.created_at || ''}`;
      if (isAlreadyProcessed(dedupKey)) return;
      markProcessed(dedupKey);

      const subjectText = ticket.subject || 'Help Desk Update';
      const detailText = ticket.reply || ticket.admin_reply || ticket.message || `Status: ${ticket.status || 'Open'}`;
      const titleText = `${eventLabel} (${ticketNum})`;
      const messageText = `${subjectText} — ${detailText}`;

      addNotificationItem({
        id: dedupKey,
        type: 'support',
        title: titleText,
        message: `💬 ${messageText}`,
        targetRoute: '/admin/settings?tab=helpdesk',
      });

      requestQueue.current.push({
        requestId: dedupKey,
        toastType: 'support',
        title: titleText,
        icon: '💬',
        message: messageText,
        silentSpeech: true,
      });

      processQueue.current();
    };

    const handleNewSupportTicket = (ticket) => {
      handleSupportEvent(ticket, 'Ticket Sent to Super Admin');
    };

    const handleTicketStatusUpdated = (ticket) => {
      handleSupportEvent(ticket, `Ticket ${ticket?.status || 'Updated'}`);
    };

    const handleLocalTicketDispatch = (e) => {
      if (e?.detail) {
        handleSupportEvent(e.detail, 'Ticket Sent to Super Admin');
      }
    };

    let bc = null;
    try {
      bc = new BroadcastChannel('mejwani_realtime_alerts');
      bc.onmessage = (event) => {
        if (event.data?.type === 'ORDER_READY') {
          handleOrderReady(event.data.payload);
        } else if (event.data?.type === 'SUPPORT_TICKET') {
          handleSupportEvent(event.data.payload, event.data.label || 'Support Message');
        }
      };
    } catch {}

    const handleAnySocketEvent = (eventName, payload) => {
      if (
        ['order-ready', 'order_ready', 'order-status-update', 'ORDER_STATUS_UPDATE'].includes(eventName) &&
        payload?.status === 'READY'
      ) {
        handleOrderReady(payload);
      }
    };

    socket.on('customer_request', handleCustomerRequest);
    socket.on('captain_only_request', handleCaptainOnlyRequest);
    socket.on('order-ready', handleOrderReady);
    socket.on('order-updated', handleOrderReady);
    socket.on('new-order', handleNewOrder);
    socket.on('new-support-ticket', handleNewSupportTicket);
    socket.on('ticket-status-updated', handleTicketStatusUpdated);
    socket.on('support-reply', handleTicketStatusUpdated);
    window.addEventListener('mejwani:new-ticket', handleLocalTicketDispatch);

    if (typeof socket.onAny === 'function') {
      socket.onAny(handleAnySocketEvent);
    }

    return () => {
      socket.off('customer_request', handleCustomerRequest);
      socket.off('captain_only_request', handleCaptainOnlyRequest);
      socket.off('order-ready', handleOrderReady);
      socket.off('order-updated', handleOrderReady);
      socket.off('new-order', handleNewOrder);
      socket.off('new-support-ticket', handleNewSupportTicket);
      socket.off('ticket-status-updated', handleTicketStatusUpdated);
      socket.off('support-reply', handleTicketStatusUpdated);
      window.removeEventListener('mejwani:new-ticket', handleLocalTicketDispatch);
      if (typeof socket.offAny === 'function') {
        socket.offAny(handleAnySocketEvent);
      }
      if (bc) bc.close();
    };
  }, [addNotificationItem]);

  const unreadCount = notifications.filter((n) => n.unread).length;

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        addNotificationItem,
        markAsRead,
        markAllAsRead,
        clearNotifications,
        triggerToast,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export default NotificationContext;