import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/StoreContext';
import Icon from './Icon';
import { useClickOutside } from '../utils/hooks';
import { relativeTime } from '../utils/dates';

const TYPE_ICONS = {
  assign: 'user-plus',
  deadline: 'clock',
  overdue: 'alert-triangle',
  status: 'activity',
  comment: 'comment',
  trip: 'tent',
};

// Колокольчик уведомлений в верхней панели
export default function NotificationsBell() {
  const { notifications, unreadCount, markNotificationRead, markAllNotificationsRead } = useStore();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useClickOutside(() => setOpen(false), open);

  const openItem = (n) => {
    markNotificationRead(n.id);
    setOpen(false);
    if (n.taskId) navigate('/board');
    else navigate('/notifications');
  };

  const shown = notifications.slice(0, 8);

  return (
    <div className="dropdown" ref={ref}>
      <button
        type="button"
        className="icon-btn icon-btn--badge"
        aria-label={`Уведомления${unreadCount ? `, непрочитанных: ${unreadCount}` : ''}`}
        title="Уведомления"
        onClick={() => setOpen((v) => !v)}
      >
        <Icon name="bell" />
        {unreadCount > 0 && <span className="badge-dot">{unreadCount > 9 ? '9+' : unreadCount}</span>}
      </button>

      {open && (
        <div className="dropdown__panel dropdown__panel--wide">
          <div className="dropdown__header">
            <strong>Уведомления</strong>
            {unreadCount > 0 && (
              <button type="button" className="link-btn" onClick={markAllNotificationsRead}>
                Прочитать все
              </button>
            )}
          </div>

          <div className="notif-list">
            {shown.length === 0 && <div className="notif-list__empty">Уведомлений пока нет</div>}
            {shown.map((n) => (
              <button
                key={n.id}
                type="button"
                className={`notif-item ${n.read ? '' : 'is-unread'}`}
                onClick={() => openItem(n)}
              >
                <span className={`notif-item__icon notif-item__icon--${n.type}`}>
                  <Icon name={TYPE_ICONS[n.type] || 'bell'} size={14} />
                </span>
                <span className="notif-item__body">
                  <span className="notif-item__text">{n.text}</span>
                  <span className="notif-item__time">{relativeTime(n.createdAt)}</span>
                </span>
                {!n.read && <span className="notif-item__dot" />}
              </button>
            ))}
          </div>

          <div className="dropdown__footer">
            <button
              type="button"
              className="link-btn"
              onClick={() => {
                setOpen(false);
                navigate('/notifications');
              }}
            >
              Все уведомления →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
