import React, { createContext, useContext, useState, useEffect } from 'react';
import { Notification } from '../types';
import { useAuth } from './AuthContext';

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  activeToast: Notification | null;
  dismissToast: () => void;
  markAsRead: (notificationId: string) => void;
  markAllAsRead: () => void;
  addNotification: (notification: Notification) => void;
  deleteNotification: (notificationId: string) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

const STORAGE_KEY = 'smart_campus_notifications';

// Web Audio API harmonic chime for instant AI match detection
function playNotificationChime() {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();

    const playTone = (freq: number, start: number, duration: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + start);

      gain.gain.setValueAtTime(0.01, ctx.currentTime + start);
      gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + start + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime + start);
      osc.stop(ctx.currentTime + start + duration);
    };

    // Upward cheerful AI match chime: C5 -> G5 -> C6
    playTone(523.25, 0, 0.25);
    playTone(783.99, 0.15, 0.25);
    playTone(1046.50, 0.30, 0.5);
  } catch {
    // Audio might be blocked before user gesture, safe to ignore
  }
}

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();
  const [allNotifications, setAllNotifications] = useState<Notification[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return [];
      }
    }
    return [];
  });

  const [activeToast, setActiveToast] = useState<Notification | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(allNotifications));
  }, [allNotifications]);

  // Filter notifications relevant to current user (or all if admin)
  const userNotifications = allNotifications.filter(n => {
    if (!currentUser) return false;
    if (currentUser.role === 'ADMIN') return true;
    return n.recipientUserId === currentUser.userId;
  });

  const unreadCount = userNotifications.filter(n => !n.read).length;

  const addNotification = (notif: Notification) => {
    setAllNotifications(prev => [notif, ...prev.filter(n => n.notificationId !== notif.notificationId)]);

    // If notification is for the active user, show toast and chime!
    if (currentUser && (notif.recipientUserId === currentUser.userId || currentUser.role === 'ADMIN')) {
      setActiveToast(notif);
      playNotificationChime();
    }
  };

  const markAsRead = (notificationId: string) => {
    setAllNotifications(prev =>
      prev.map(n => (n.notificationId === notificationId ? { ...n, read: true } : n))
    );
  };

  const markAllAsRead = () => {
    if (!currentUser) return;
    setAllNotifications(prev =>
      prev.map(n => {
        if (currentUser.role === 'ADMIN' || n.recipientUserId === currentUser.userId) {
          return { ...n, read: true };
        }
        return n;
      })
    );
  };

  const deleteNotification = (notificationId: string) => {
    setAllNotifications(prev => prev.filter(n => n.notificationId !== notificationId));
  };

  const dismissToast = () => {
    setActiveToast(null);
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications: userNotifications,
        unreadCount,
        activeToast,
        dismissToast,
        markAsRead,
        markAllAsRead,
        addNotification,
        deleteNotification,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};
