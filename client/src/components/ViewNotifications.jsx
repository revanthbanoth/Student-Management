import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { BsBell, BsCheckCircleFill, BsClock, BsFileEarmarkText } from 'react-icons/bs';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import BackButton from './BackButton';
import { formatCurrencyInText } from '../utils/formatCurrency';

const readCache = (key) => {
  if (!key) return null;
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const writeCache = (key, data) => {
  if (!key) return;
  try {
    sessionStorage.setItem(key, JSON.stringify(data));
  } catch {
    /* ignore storage quota errors */
  }
};

const ViewNotifications = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const role = user?.role;
  const userId = user?.id;
  const cacheKey = role && userId ? `notificationsCache:${role}:${userId}` : '';

  const [notifications, setNotifications] = useState(() => readCache(cacheKey) || []);
  const [loading, setLoading] = useState(() => !readCache(cacheKey));
  const [loadError, setLoadError] = useState('');
  const [selectedNotification, setSelectedNotification] = useState(null);

  const fetchNotifications = useCallback(() => {
    if (!userId || !role) return;
    setLoadError('');
    if (!readCache(cacheKey)) setLoading(true);
    api.get(`/notification/user/${role}/${userId}`)
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : [];
        setNotifications(list);
        writeCache(cacheKey, list);
      })
      .catch((err) => {
        setLoadError(err.response?.data?.message || 'Unable to load notifications.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [role, userId, cacheKey]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const handleNotificationClick = async (notification) => {
    setSelectedNotification(notification);
    if (!notification.isRead) {
      try {
        await api.put(`/notification/read/${notification._id}`);
        setNotifications((prev) => {
          const updated = prev.map((n) => (n._id === notification._id ? { ...n, isRead: true } : n));
          writeCache(cacheKey, updated);
          return updated;
        });
      } catch (err) {
        console.error(err);
      }
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text)] px-4 py-6 md:p-10 relative">
      {/* Detail Modal */}
      {selectedNotification && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] shadow-lg max-w-2xl w-full overflow-hidden flex flex-col">
            <div className="bg-[#1E3A5F] text-white px-5 py-4 flex justify-between items-center">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <BsBell aria-hidden="true" /> Notification Details
              </h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setSelectedNotification(null)}
                className="text-white/80 hover:text-white text-2xl leading-none w-9 h-9"
              >
                &times;
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[70vh] space-y-5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--color-muted)]">
                <BsClock aria-hidden="true" />
                <span className="tabular-nums">{new Date(selectedNotification.date).toLocaleString()}</span>
                <span className="uppercase font-semibold px-2 py-0.5 rounded-[4px] bg-[var(--color-paper)] border border-[var(--color-border)] text-[var(--color-text)]">
                  {selectedNotification.type || 'Info'}
                </span>
              </div>

              <div className="bg-[var(--color-paper)] p-5 rounded-[6px] border border-[var(--color-border)]">
                <p className="text-base text-[var(--color-text)] leading-relaxed whitespace-pre-wrap">
                  {formatCurrencyInText(selectedNotification.message)}
                </p>
              </div>

              {selectedNotification.type === 'exam' && (
                <button
                  type="button"
                  onClick={() => navigate(`/${role}/exams`)}
                  className="inline-flex items-center gap-2 min-h-[44px] bg-[#1E3A5F] hover:bg-[#162C49] text-white font-semibold px-5 rounded-[6px] text-sm"
                >
                  <BsCheckCircleFill aria-hidden="true" /> View Exam Schedule
                </button>
              )}

              {selectedNotification.attachmentUrl && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">Attachment</p>
                  {selectedNotification.attachmentType === 'image' ? (
                    <img
                      src={selectedNotification.attachmentUrl}
                      alt="Attachment"
                      className="rounded-[6px] border border-[var(--color-border)] max-w-full"
                    />
                  ) : (
                    <a
                      href={selectedNotification.attachmentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 bg-[var(--color-paper)] hover:border-[#1E3A5F] p-4 rounded-[6px] border border-[var(--color-border)] transition-colors"
                    >
                      <BsFileEarmarkText size={22} className="text-[#1E3A5F] dark:text-[#93C5FD]" aria-hidden="true" />
                      <div>
                        <p className="font-semibold text-sm text-[var(--color-text)]">View Attached Document</p>
                        <p className="text-xs text-[var(--color-muted)]">Opens in a new tab</p>
                      </div>
                    </a>
                  )}
                </div>
              )}
            </div>

            <div className="px-5 py-3 border-t border-[var(--color-border)] bg-[var(--color-paper)] flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedNotification(null)}
                className="min-h-[40px] bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text)] px-5 rounded-[6px] font-medium text-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-[var(--color-border)]">
          <BackButton label="Back" />
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Notifications</h1>
            <p className="text-xs text-[var(--color-muted)]">School notices, updates, and announcements.</p>
          </div>
        </div>

        <div className="space-y-3">
          {loadError && (
            <div role="alert" className="p-4 rounded-[8px] border border-[#FECACA] dark:border-[#7F1D1D] bg-[#FEF2F2] dark:bg-[#3A1E1E] text-[#991B1B] dark:text-[#FCA5A5] flex flex-wrap items-center justify-between gap-3 text-sm">
              <span>{loadError}</span>
              <button
                type="button"
                onClick={fetchNotifications}
                className="min-h-[36px] px-3.5 rounded-[6px] bg-[#1E3A5F] text-white text-xs font-semibold hover:bg-[#162C49]"
              >
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="space-y-3" aria-label="Loading notifications">
              {[1, 2, 3].map((i) => (
                <div key={i} className="p-4 sm:p-5 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] animate-pulse flex items-start gap-3.5">
                  <span className="mt-1.5 w-2.5 h-2.5 rounded-full bg-[var(--color-border)] shrink-0" />
                  <div className="flex-1 space-y-2.5">
                    <div className="h-4 bg-[var(--color-paper)] rounded w-3/4" />
                    <div className="h-3 bg-[var(--color-paper)] rounded w-1/4" />
                  </div>
                </div>
              ))}
            </div>
          ) : notifications.length > 0 ? (
            notifications.map((n) => (
              <button
                type="button"
                key={n._id}
                onClick={() => handleNotificationClick(n)}
                className={`w-full text-left p-4 sm:p-5 rounded-[8px] border transition-colors flex items-start gap-3.5 ${
                  !n.isRead
                    ? 'bg-[var(--color-surface)] border-[#1E3A5F]'
                    : 'bg-[var(--color-surface)] border-[var(--color-border)] hover:border-[#1E3A5F]/50'
                }`}
              >
                <span
                  className={`mt-1.5 w-2.5 h-2.5 rounded-full shrink-0 ${
                    !n.isRead ? 'bg-[#1E3A5F]' : 'bg-[var(--color-border)]'
                  }`}
                  aria-hidden="true"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap justify-between items-start gap-2">
                    <p className={`text-sm sm:text-base whitespace-pre-wrap ${!n.isRead ? 'font-semibold text-[var(--color-text)]' : 'text-[var(--color-text)]'}`}>
                      {formatCurrencyInText(n.message)}
                    </p>
                    <span className="text-xs text-[var(--color-muted)] tabular-nums whitespace-nowrap">
                      {new Date(n.date).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 mt-2">
                    <span className={`text-[10px] uppercase font-semibold tracking-wider px-2 py-0.5 rounded-[4px] ${
                      n.type === 'alert'
                        ? 'bg-[#FEF2F2] dark:bg-[#3A1E1E] text-[#A4432F] dark:text-[#FCA5A5]'
                        : n.type === 'result'
                          ? 'bg-[#ECFDF5] dark:bg-[#132E24] text-[#15803D] dark:text-[#6EE7B7]'
                          : n.type === 'exam'
                            ? 'bg-[#FFFBEB] dark:bg-[#3A2E14] text-[#92400E] dark:text-[#FCD34D]'
                            : 'bg-[var(--color-paper)] text-[var(--color-muted)]'
                    }`}>
                      {n.type || 'General'}
                    </span>
                    {n.attachmentUrl && (
                      <span className="inline-flex items-center gap-1 text-xs text-[#1E3A5F] dark:text-[#93C5FD] font-medium">
                        <BsFileEarmarkText aria-hidden="true" /> Attachment
                      </span>
                    )}
                  </div>
                </div>
              </button>
            ))
          ) : !loadError ? (
            <div className="text-center py-16 bg-[var(--color-surface)] rounded-[8px] border border-[var(--color-border)]">
              <BsBell size={36} className="mx-auto text-[var(--color-muted)] mb-3" aria-hidden="true" />
              <p className="text-base font-semibold text-[var(--color-text)]">No notifications</p>
              <p className="text-sm text-[var(--color-muted)] mt-1">You are all caught up.</p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default ViewNotifications;
