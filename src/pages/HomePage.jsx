import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../store/StoreContext'
import Icon from '../components/Icon'
import Avatar from '../components/Avatar'
import RoutePhoto from '../components/RoutePhoto'
import EmptyState from '../components/EmptyState'
import { StatusBadge, PriorityBadge, TripStatusBadge } from '../components/Badges'
import {
  todayISO,
  formatDate,
  formatDateRange,
  deadlineHint,
  daysUntil,
} from '../utils/dates'
import { fullName, plural } from '../utils/helpers'
import { formatNotificationDate } from '../store/StoreContext'
import { canViewTrip, canViewTask } from '../utils/permissions'

function greeting() {
  const h = new Date().getHours()
  if (h < 5) return 'Доброй ночи'
  if (h < 12) return 'Доброе утро'
  if (h < 18) return 'Добрый день'
  return 'Добрый вечер'
}

// «Главная» — ближайшие 3 заезда со статусом готовности,
// критические задачи, последние уведомления.
export default function HomePage() {
  const { currentUser, users, tasks, trips, routes, getRoute, getUser, readiness, notifications } = useStore()
  const navigate = useNavigate()

  const today = new Date()
  const todayStr = today.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' })

  // Ближайшие заезды: идёт сейчас или начинается в будущем (максимум 3).
  // Гид видит только свои заезды
  const upcoming = trips
    .filter((t) => t.status !== 'archived' && t.endDate >= todayISO() && canViewTrip(currentUser, t))
    .sort((a, b) => (a.startDate < b.startDate ? -1 : a.startDate > b.startDate ? 1 : 0))
    .slice(0, 3)

  const activeTrips = trips.filter((t) => t.status === 'active' && canViewTrip(currentUser, t))
  const myActive = tasks.filter(
    (t) => t.assigneeId === currentUser.id && t.status !== 'done' && t.status !== 'archive',
  )
  const myOverdue = myActive.filter((t) => t.deadline && daysUntil(t.deadline) < 0)
  const myWeek = myActive.filter((t) => t.deadline && daysUntil(t.deadline) >= 0 && daysUntil(t.deadline) <= 7)

  const critical = tasks
    .filter(
      (t) =>
        (t.priority === 'critical' || t.priority === 'high') &&
        t.status !== 'done' &&
        t.status !== 'archive' &&
        canViewTask(currentUser, t, trips.find((x) => x.id === t.tripId) || null),
    )
    .sort((a, b) => {
      const da = a.deadline || '9999-12-31'
      const db = b.deadline || '9999-12-31'
      return da < db ? -1 : da > db ? 1 : 0
    })
    .slice(0, 7)

  const stats = [
    {
      key: 'active',
      label: 'Моих активных задач',
      value: myActive.length,
      icon: 'activity',
      tone: 'accent',
      hint: `${myWeek.length} ${plural(myWeek.length, 'срок', 'срока', 'сроков')} на этой неделе`,
      to: '/board',
    },
    {
      key: 'overdue',
      label: 'Просрочено',
      value: myOverdue.length,
      icon: 'alert-triangle',
      tone: myOverdue.length > 0 ? 'danger' : 'muted',
      hint: myOverdue.length > 0 ? 'требуют внимания' : 'всё по срокам',
      to: '/board',
    },
    {
      key: 'trips',
      label: 'Заездов в пути',
      value: activeTrips.length,
      icon: 'bus',
      tone: 'success',
      hint: `всего в планах: ${trips.filter((t) => t.status === 'planning' || t.status === 'ready').length}`,
      to: '/trips',
    },
    {
      key: 'team',
      label: 'Сотрудников в команде',
      value: users.length,
      icon: 'users',
      tone: 'muted',
      hint: 'гиды, координаторы, служба',
      to: '/team',
    },
  ]

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h1 className="page__title">
            {greeting()}, {currentUser.firstName}!
          </h1>
          <p className="page__subtitle">{todayStr}</p>
        </div>
        <div className="page__header-actions">
          <Link className="btn btn--soft" to="/board">
            <Icon name="columns" size={16} /> Доска задач
          </Link>
          <Link className="btn btn--primary" to="/trips">
            <Icon name="tent" size={16} /> Все заезды
          </Link>
        </div>
      </div>

      <div className="stats-grid">
        {stats.map((s) => (
          <button key={s.key} type="button" className={`stat-card stat-card--${s.tone}`} onClick={() => navigate(s.to)}>
            <span className="stat-card__icon">
              <Icon name={s.icon} size={20} />
            </span>
            <span className="stat-card__body">
              <span className="stat-card__value">{s.value}</span>
              <span className="stat-card__label">{s.label}</span>
              <span className="stat-card__hint">{s.hint}</span>
            </span>
          </button>
        ))}
      </div>

      <section className="panel">
        <div className="panel__header">
          <h2 className="panel__title">
            <Icon name="tent" size={17} /> Ближайшие заезды
          </h2>
          <Link className="link-btn" to="/trips">Все заезды →</Link>
        </div>
        {upcoming.length === 0 ? (
          <EmptyState icon="tent" title="Ближайших заездов нет" hint="Создайте заезд в разделе «Заезды»" />
        ) : (
          <div className="trip-cards">
            {upcoming.map((trip) => {
              const route = getRoute(trip.routeId)
              const percent = readiness(trip.id)
              const tripTasks = tasks.filter((t) => t.tripId === trip.id && t.status !== 'archive')
              const openTasks = tripTasks.filter((t) => t.status !== 'done')
              const criticalTasks = openTasks.filter((t) => t.priority === 'critical' || t.priority === 'high')
              const days = daysUntil(trip.startDate)
              const participants = (trip.participantIds || []).length

              return (
                <article key={trip.id} className="trip-card" role="button" tabIndex={0}
                  onClick={() => navigate(`/trips/${trip.id}`)}
                  onKeyDown={(e) => e.key === 'Enter' && navigate(`/trips/${trip.id}`)}
                >
                  <RoutePhoto route={route} compact className="trip-card__photo">
                    <span className="trip-card__photo-badge">
                      <TripStatusBadge status={trip.status} size="sm" />
                    </span>
                  </RoutePhoto>

                  <div className="trip-card__body">
                    <div className="trip-card__top">
                      <h3 className="trip-card__name">{route ? route.name : 'Маршрут'}</h3>
                      <span className="trip-card__dates">
                        <Icon name="calendar" size={13} />
                        {formatDateRange(trip.startDate, trip.endDate)}
                      </span>
                    </div>

                    <div className="trip-card__meta">
                      <span title="Участники">
                        <Icon name="users" size={13} /> {participants} {plural(participants, 'участник', 'участника', 'участников')}
                      </span>
                      <span title="Открытых задач">
                        <Icon name="check-square" size={13} /> {openTasks.length} открытых
                      </span>
                      <span className={criticalTasks.length ? 'is-danger' : ''} title="Критические задачи">
                        <Icon name="alert-triangle" size={13} /> {criticalTasks.length} критичных
                      </span>
                    </div>

                    <div className="readiness" title={`Готовность заезда: ${percent}%`}>
                      <div className="readiness__head">
                        <span>Готовность</span>
                        <strong className={readinessTone(percent)}>{percent}%</strong>
                      </div>
                      <div className="progress">
                        <div className={`progress__bar ${readinessTone(percent)}`} style={{ width: `${percent}%` }} />
                      </div>
                    </div>

                    <div className="trip-card__foot">
                      <span className="trip-card__start">
                        {days === 0
                          ? 'Старт сегодня'
                          : days > 0
                            ? `Старт через ${days} ${plural(days, 'день', 'дня', 'дней')}`
                            : 'Идёт сейчас'}
                      </span>
                      <span className="link-btn">Открыть →</span>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      <div className="home-grid">
        <section className="panel">
          <div className="panel__header">
            <h2 className="panel__title">
              <Icon name="alert-triangle" size={17} /> Критические задачи
            </h2>
            <Link className="link-btn" to="/board">Все задачи →</Link>
          </div>
          {critical.length === 0 ? (
            <EmptyState icon="check-circle" title="Критических задач нет" hint="Кажется, всё под контролем" />
          ) : (
            <ul className="deadline-list">
              {critical.map((t) => {
                const over = t.deadline && daysUntil(t.deadline) < 0
                const trip = t.tripId ? trips.find((x) => x.id === t.tripId) : null
                const route = trip ? getRoute(trip.routeId) : null
                return (
                  <li key={t.id}>
                    <button type="button" className={`deadline-item ${over ? 'is-overdue' : ''}`} onClick={() => navigate('/board')}>
                      <span className="deadline-item__date">
                        <strong>{t.deadline ? formatDate(t.deadline).slice(0, 5) : '—'}</strong>
                        <small>{t.deadline ? deadlineHint(t.deadline, t.status) : 'без срока'}</small>
                      </span>
                      <span className="deadline-item__body">
                        <span className="deadline-item__key">{t.key}</span>
                        <span className="deadline-item__title">{t.title}</span>
                        <span className="deadline-item__project">{route ? route.name : 'Без заезда'}</span>
                      </span>
                      <span className="deadline-item__badges">
                        <PriorityBadge priority={t.priority} size="sm" />
                        <StatusBadge status={t.status} size="sm" />
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <section className="panel">
          <div className="panel__header">
            <h2 className="panel__title">
              <Icon name="bell" size={17} /> Последние уведомления
            </h2>
            <Link className="link-btn" to="/notifications">Все →</Link>
          </div>
          {notifications.length === 0 ? (
            <EmptyState icon="bell" title="Уведомлений нет" />
          ) : (
            <ul className="updates-list">
              {notifications.slice(0, 5).map((n) => (
                <li key={n.id} className={`update-item ${n.read ? '' : 'is-unread'}`}>
                  <span className="update-item__icon">
                    <Icon name={notifIcon(n.type)} size={15} />
                  </span>
                  <div className="update-item__body">
                    <p className="update-item__text">{n.text}</p>
                    <span className="update-item__time">{formatNotificationDate(n.createdAt)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="panel">
        <div className="panel__header">
          <h2 className="panel__title">
            <Icon name="users" size={17} /> Кто на маршруте сейчас
          </h2>
          <Link className="link-btn" to="/team">Команда →</Link>
        </div>
        {activeTrips.length === 0 ? (
          <EmptyState icon="map" title="Сейчас никто не в пути" hint="Заезды со статусом «В пути» появятся здесь" />
        ) : (
          <div className="onroute-list">
            {activeTrips.map((trip) => {
              const route = getRoute(trip.routeId)
              const guides = (trip.guideIds || []).map(getUser).filter(Boolean)
              return (
                <div key={trip.id} className="onroute-item">
                  <div className="onroute-item__main">
                    <strong>{route ? route.name : 'Маршрут'}</strong>
                    <span className="hint">
                      {formatDate(trip.startDate)} — {formatDate(trip.endDate)} · {trip.notes || 'Без заметок'}
                    </span>
                  </div>
                  <div className="onroute-item__people">
                    {guides.map((g) => (
                      <Avatar key={g.id} user={g} size={28} />
                    ))}
                    <span className="hint">{guides.length} {plural(guides.length, 'сотрудник', 'сотрудника', 'сотрудников')}</span>
                  </div>
                  <button type="button" className="btn btn--soft btn--sm" onClick={() => navigate(`/trips/${trip.id}`)}>
                    Открыть
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}

function readinessTone(percent) {
  if (percent >= 80) return 'is-success'
  if (percent >= 50) return 'is-warning'
  return 'is-danger'
}

function notifIcon(type) {
  return { assign: 'user-plus', deadline: 'clock', status: 'refresh', comment: 'message-square', trip: 'tent' }[type] || 'bell'
}
