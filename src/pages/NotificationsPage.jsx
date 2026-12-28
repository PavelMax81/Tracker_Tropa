import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore, formatNotificationDate } from '../store/StoreContext'
import Icon from '../components/Icon'
import EmptyState from '../components/EmptyState'

const TYPE_FILTERS = [
  { id: 'all', label: 'Все', icon: 'bell' },
  { id: 'assign', label: 'Назначения', icon: 'user-plus' },
  { id: 'deadline', label: 'Сроки', icon: 'clock' },
  { id: 'status', label: 'Статусы', icon: 'refresh' },
  { id: 'comment', label: 'Комментарии', icon: 'message-square' },
  { id: 'trip', label: 'Заезды', icon: 'tent' },
]

// «Уведомления» — история событий пользователя
export default function NotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead, unreadCount } = useStore()
  const navigate = useNavigate()
  const [filter, setFilter] = useState('all')
  const [onlyUnread, setOnlyUnread] = useState(false)

  const list = notifications
    .filter((n) => (filter === 'all' ? true : n.type === filter))
    .filter((n) => (onlyUnread ? !n.read : true))

  const open = (n) => {
    markNotificationRead(n.id)
    if (n.taskId) navigate('/board')
    else if (n.key?.startsWith('trip:')) navigate('/trips')
    else navigate('/board')
  }

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h1 className="page__title">Уведомления</h1>
          <p className="page__subtitle">
            {unreadCount > 0 ? `${unreadCount} непрочитанных` : 'Все прочитаны'}
          </p>
        </div>
        <div className="page__header-actions">
          <button
            type="button"
            className="btn btn--soft"
            onClick={markAllNotificationsRead}
            disabled={unreadCount === 0}
          >
            <Icon name="check-all" size={16} /> Прочитать все
          </button>
        </div>
      </div>

      <div className="board-filters">
        {TYPE_FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            className={`filter-chip ${filter === f.id ? 'is-active' : ''}`}
            onClick={() => setFilter(f.id)}
          >
            <Icon name={f.icon} size={14} /> {f.label}
          </button>
        ))}
        <label className="filter-check">
          <input type="checkbox" checked={onlyUnread} onChange={(e) => setOnlyUnread(e.target.checked)} />
          Только непрочитанные
        </label>
      </div>

      {list.length === 0 ? (
        <EmptyState icon="bell" title="Уведомлений нет" hint="Здесь появятся назначения, сроки и комментарии" />
      ) : (
        <ul className="notif-list">
          {list.map((n) => (
            <li key={n.id}>
              <button
                type="button"
                className={`notif-item ${n.read ? '' : 'is-unread'}`}
                onClick={() => open(n)}
              >
                <span className={`notif-item__icon notif-item__icon--${n.type}`}>
                  <Icon name={iconOf(n.type)} size={16} />
                </span>
                <span className="notif-item__body">
                  <span className="notif-item__text">{n.text}</span>
                  <span className="notif-item__time">{formatNotificationDate(n.createdAt)}</span>
                </span>
                {!n.read && <span className="notif-item__dot" aria-label="Непрочитано" />}
                <Icon name="chevron-right" size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function iconOf(type) {
  return { assign: 'user-plus', deadline: 'clock', status: 'refresh', comment: 'message-square', trip: 'tent' }[type] || 'bell'
}
