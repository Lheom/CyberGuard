import React, { useState, useEffect } from 'react';
import { collection, query, where, orderBy, limit, onSnapshot, doc, writeBatch, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { Bell, Check, Trash2, ShieldAlert, CheckCircle2, MessageSquare, AlertTriangle, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';

export const NotificationBell: React.FC = () => {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;

    // Real-time listener on top-level notifications collection
    const q = query(
      collection(db, 'notifications'),
      where('recipientId', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(40)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));
        setNotifications(list);
      },
      (error) => {
        console.error('Error fetching notifications:', error);
      }
    );

    return () => unsubscribe();
  }, [user]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllAsRead = async () => {
    if (!user || unreadCount === 0) return;
    try {
      const batch = writeBatch(db);
      notifications.forEach((n) => {
        if (!n.read) {
          batch.update(doc(db, 'notifications', n.id), { read: true });
        }
      });
      await batch.commit();
      toast.success('All notifications marked as read.');
    } catch (err) {
      console.error('Failed to mark all as read:', err);
      toast.error('Failed to update notifications.');
    }
  };

  const markSingleAsRead = async (id: string, caseId?: string) => {
    try {
      await updateDoc(doc(db, 'notifications', id), { read: true });
      if (caseId) {
        const userRole = profile?.role || 'citizen';
        navigate(`/${userRole}/case/${caseId}`);
        setIsOpen(false);
      }
    } catch (err) {
      console.error('Error marking notification read:', err);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'tamper_alert':
        return <ShieldAlert className="w-4 h-4 text-rose-500" />;
      case 'case_filed':
        return <FileText className="w-4 h-4 text-sky-500" />;
      case 'status_changed':
        return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
      case 'evidence_requested':
        return <AlertTriangle className="w-4 h-4 text-amber-500" />;
      case 'reroute_pending':
        return <MessageSquare className="w-4 h-4 text-purple-500" />;
      default:
        return <Bell className="w-4 h-4 text-slate-500" />;
    }
  };

  return (
    <div className="relative z-50">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-full text-slate-400 hover:text-slate-900 focus:outline-none transition-colors"
        id="notification-bell-btn"
      >
        <Bell className="w-6 h-6" />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 inline-flex items-center justify-center px-1.5 py-0.5 text-2xs font-extrabold leading-none text-white bg-rose-600 rounded-full">
            {unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop cover for clicking out */}
            <div className="fixed inset-0" onClick={() => setIsOpen(false)} />

            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 mt-2 w-80 bg-white border border-slate-100 rounded-2xl shadow-xl z-50 overflow-hidden"
              id="notifications-dropdown"
            >
              <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <span className="text-xs font-black uppercase tracking-widest text-slate-800">
                  Notifications ({unreadCount} unread)
                </span>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="text-2xs font-black text-teal-600 hover:text-teal-850 uppercase tracking-wider flex items-center gap-1 transition-all"
                  >
                    <Check className="w-3 h-3" /> Mark Read
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-slate-50">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 italic text-xs">
                    No notifications yet.
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => markSingleAsRead(n.id, n.caseId)}
                      className={`p-4 flex gap-3 hover:bg-slate-50 cursor-pointer transitions-all ${
                        !n.read ? 'bg-teal-50/20Border border-l-4 border-l-teal-600' : 'opacity-80'
                      }`}
                    >
                      <div className="mt-0.5">{getIcon(n.type)}</div>
                      <div className="flex-1 space-y-0.5 text-left">
                        <p className="text-xs font-black text-slate-800 uppercase tracking-tight">
                          {n.title}
                        </p>
                        <p className="text-2xs text-slate-500 font-medium leading-relaxed">
                          {n.body}
                        </p>
                        <p className="text-[9px] text-slate-400 font-bold">
                          {n.createdAt?.seconds
                            ? new Date(n.createdAt.seconds * 1000).toLocaleString()
                            : 'Just now'}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
