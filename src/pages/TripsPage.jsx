import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/StoreContext'
import Icon from '../components/Icon'
import RoutePhoto from '../components/RoutePhoto'
import EmptyState from '../components/EmptyState'
import TripFormModal from '../components/TripFormModal'
import { TripStatusBadge } from '../components/Badges'
import { TRIP_STATUSES, tripStatusLabel } from '../utils/constants'
import { formatDateRange, daysUntil } from '../utils/dates'
import { plural } from '../utils/helpers'
import { canViewTrip, canManageTrips } from '../utils/permissions'

// «Заезды» — список заездов компании с фильтрами и созданием
export default function TripsPage() {
  const { trips, getRoute, readiness, tasks, currentUser } = useStore()
  const navigate = useNavigate()

  const [status, setStatus] = useState('all')
  const [query, setQuery] = useState('')
  const [formOpen, setFormOpen] = useState(false)

  const canCreate = canManageTrips(currentUser)

  // Гид видит только свои заезды; координатор, админ и бухгалтер — все
  const visibleTrips = trips.filter((t) => canViewTrip(currentUser, t))

  const filtered = visibleTrips
    .filter((t) => (status === 'all' ? true : t.status === status))
    .filter((t) => {
      const q = query.trim().toLowerCase()
      if (!q) return true
      const r = getRoute(t.routeId)
      return `${r?.name || ''} ${t.startDate} ${t.notes || ''}`.toLowerCase().includes(q)
    })
    .sort((a, b) => (a.startDate < b.startDate ? 1 : -1))

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h1 className="page__title">Заезды</h1>
          <p className="page__subtitle">{visibleTrips.length} заездов доступно вам</p>
        </div>
        <div className="page__header-actions">
          {canCreate && (
            <button type="button" className="btn btn--primary" onClick={() => setFormOpen(true)}>
              <Icon name="plus" size={16} /> Новый заезд
            </button>
          )}
        </div>
      </div>

      <div className="board-filters">
        <span className="input-with-icon input-with-icon--plain board-filters__search">
          <Icon name="search" size={16} />
          <input
            className="input"
            placeholder="Поиск по маршруту или заметкам…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Поиск заездов"
          />
        </span>
        <select className="input input--sm" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Статус заезда">
          <option value="all">Все статусы</option>
          {TRIP_STATUSES.map((s) => (
            <option key={s.id} value={s.id}>{s.label}</option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon="tent"
          title="Заезды не найдены"
          hint={canCreate ? 'Измените фильтры или создайте новый заезд' : 'Измените фильтры поиска'}
          action={
            canCreate ? (
              <button type="button" className="btn btn--primary" onClick={() => setFormOpen(true)}>
                <Icon name="plus" size={16} /> Новый заезд
              </button>
            ) : null
          }
        />
      ) : (
        <div className="trip-list">
          {filtered.map((trip) => {
            const route = getRoute(trip.routeId)
            const percent = readiness(trip.id)
            const openTasks = tasks.filter((t) => t.tripId === trip.id && t.status !== 'done' && t.status !== 'archive')
            const days = daysUntil(trip.startDate)
            const participants = (trip.participantIds || []).length

            return (
              <article
                key={trip.id}
                className="trip-row"
                role="button"
                tabIndex={0}
                onClick={() => navigate(`/trips/${trip.id}`)}
                onKeyDown={(e) => e.key === 'Enter' && navigate(`/trips/${trip.id}`)}
              >
                <RoutePhoto route={route} compact className="trip-row__photo" />

                <div className="trip-row__main">
                  <div className="trip-row__head">
                    <h3 className="trip-row__name">{route ? route.name : 'Маршрут'}</h3>
                    <TripStatusBadge status={trip.status} size="sm" />
                  </div>
                  <div className="trip-row__meta">
                    <span><Icon name="calendar" size={14} /> {formatDateRange(trip.startDate, trip.endDate)}</span>
                    <span><Icon name="map" size={14} /> {route ? route.region : '—'}</span>
                    <span><Icon name="users" size={14} /> {participants} {plural(participants, 'участник', 'участника', 'участников')}</span>
                    <span><Icon name="check-square" size={14} /> {openTasks.length} открытых задач</span>
                  </div>
                  {trip.notes && <p className="trip-row__notes">{trip.notes}</p>}
                </div>

                <div className="trip-row__side">
                  <div className="readiness readiness--sm">
                    <div className="readiness__head">
                      <span>Готовность</span>
                      <strong className={percent >= 80 ? 'is-success' : percent >= 50 ? 'is-warning' : 'is-danger'}>
                        {percent}%
                      </strong>
                    </div>
                    <div className="progress">
                      <div
                        className={`progress__bar ${percent >= 80 ? 'is-success' : percent >= 50 ? 'is-warning' : 'is-danger'}`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                  <span className="trip-row__start">
                    {days > 0
                      ? `Старт через ${days} ${plural(days, 'день', 'дня', 'дней')}`
                      : days === 0
                        ? 'Старт сегодня'
                        : trip.endDate >= new Date().toISOString().slice(0, 10)
                          ? 'Идёт сейчас'
                          : tripStatusLabel(trip.status)}
                  </span>
                  <span className="link-btn">Открыть →</span>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {formOpen && <TripFormModal open onClose={() => setFormOpen(false)} />}
    </div>
  )
}
