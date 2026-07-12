import { createContext, useState, useEffect, useContext } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import API from '../services/api';

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const { token } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [toasts, setToasts] = useState([]);
  const [socket, setSocket] = useState(null);

  // 1. Fetch historical notifications
  const fetchNotifications = async () => {
    if (!token) return;
    try {
      const res = await API.get('/notifications');
      if (res.data.success) {
        setNotifications(res.data.notifications);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error.message);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [token]);

  // 2. Establish live WebSocket connection
  useEffect(() => {
    if (!token) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
      return;
    }

    const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
    const newSocket = io(socketUrl);
    setSocket(newSocket);

    // Listen for live new notifications
    newSocket.on('notification:new', (notification) => {
      setNotifications((prev) => [notification, ...prev]);
      addToast(notification.title, notification.message, notification.type);
    });

    // Clean up
    return () => {
      newSocket.disconnect();
    };
  }, [token]);

  // Helper: display ephemeral toast
  const addToast = (title, message, type = 'System') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, title, message, type }]);
    
    // Auto remove after 6 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 6000);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const handleMarkRead = async (id) => {
    try {
      const res = await API.put(`/notifications/${id}`);
      if (res.data.success) {
        setNotifications((prev) =>
          prev.map((n) => (n._id === id ? { ...n, read: true } : n))
        );
      }
    } catch (error) {
      console.error('Error reading notification:', error.message);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      const res = await API.put('/notifications/mark-all-read');
      if (res.data.success) {
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      }
    } catch (error) {
      console.error('Error marking all as read:', error.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await API.delete(`/notifications/${id}`);
      if (res.data.success) {
        setNotifications((prev) => prev.filter((n) => n._id !== id));
      }
    } catch (error) {
      console.error('Error deleting notification:', error.message);
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        toasts,
        addToast,
        removeToast,
        markAsRead: handleMarkRead,
        markAllRead: handleMarkAllRead,
        deleteNotification: handleDelete,
        refreshNotifications: fetchNotifications,
        socket
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => useContext(NotificationContext);
export default NotificationContext;
