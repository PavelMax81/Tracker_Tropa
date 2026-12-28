import { Link, useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../store/StoreContext'
import Icon from '../components/Icon'
import RoutePhoto, { LocationChip } from '../components/RoutePhoto'
import EmptyState from '../components/EmptyState'
import TripFormModal from '../components/TripFormModal'
import { TripStatusBadge } from '../components/Badges'
import { locationTypeLabel } from '../utils/constants'
import { formatDateRange, daysUntil } from '../utils/dates'
import { plural } from '../utils/helpers'
import { canManageTrips, canViewTrip } from '../utils/permissions'
import { useState } from 'react'

// Страница маршрута: описание, чек-лист шаблона, локации и заезды
export default function RoutePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { routes, trips, tasks, readiness, currentUser } = useStore()
  const [tripOpen, setTripOpen] = useState(false)

  const route = routes.find((r) => r.id === id)
  const canCreateTrip = canManageTrips(currentUser)

  if (!route) {
    return (
      <div className="page">
        <EmptyState
          icon="map"
          title="Маршрут не найден"
          action={
            <Link className="btn btn--soft" to="/routes">
              <Icon name="arrow-left" size={16} /> К каталогу
            </Link>
          }
        />
      </div>
    )
  }

  const routeTrips = trips
    .filter((t) => t.routeId === route.id && canViewTrip(currentUser, t))
    .sort((a, b) => (a.startDate < b.startDate ? 1 : -1))

  return (
    <div className="page page--route">
      <div className="route-hero">
        <RoutePhoto route={route} className="route-hero__photo" />
        <div className="route-hero__body">
          <Link className="link-btn" to="/routes">
            <Icon name="arrow-left" size={14} /> Все маршруты
          </Link>
          <h1 className="route-hero__title">{route.name}</h1>
          <div className="route-hero__meta">
            <span><Icon name="map" size={15} /> {route.region}</span>
            <span><Icon name="calendar" size={15} /> {route.days} дней</span>
            <span><Icon name="mountain" size={15} /> Сложность: {route.difficulty}</span>
            <span><Icon name="homePin" size={15} /> {route.locations.length} локаций</span>
          </div>
          <p className="route-hero__summary">{route.summary}</p>
          <div className="route-hero__actions">
            {canCreateTrip && (
              <button type="button" className="btn btn--primary" onClick={() => setTripOpen(true)}>
                <Icon name="plus" size={16} /> Новый заезд на маршруте
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="route-cols">
        <section className="panel">
          <div className="panel__header">
            <h2 className="panel__title">
              <Icon name="route" size={17} /> Точки маршрута
            </h2>
          </div>
          <ol className="route-timeline">
            {route.locations.map((loc) => (
              <li key={loc.id} className="route-timeline__item">
                <span className={`route-timeline__dot route-timeline__dot--${loc.type}`} />
                <div className="route-timeline__body">
                  <div className="route-timeline__head">
                    <strong>{loc.name}</strong>
                    <span className="hint">день {loc.day}</span>
                  </div>
                  <LocationChip type={loc.type} label={locationTypeLabel(loc.type)} />
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="panel">
          <div className="panel__header">
            <h2 className="panel__title">
              <Icon name="list" size={17} /> Шаблон чек-листа
            </h2>
          </div>
          <p className="hint">Этот список копируется в чек-листы каждого нового заезда.</p>
          <ul className="route-checklist">
            {route.checklistTemplate.map((item, i) => (
              <li key={i} className="check-item">
                <Icon name="check" size={15} />
                <span className="check-item__text">{item}</span>
              </li>
            ))}
            {route.checklistTemplate.length === 0 && <li className="hint">Шаблон пуст</li>}
          </ul>

          <div className="panel__header" style={{ marginTop: 18 }}>
            <h2 className="panel__title">
              <Icon name="tent" size={17} /> Заезды на маршруте
            </h2>
          </div>
          {routeTrips.length === 0 ? (
            <EmptyState icon="tent" title="Заездов пока нет" hint="Создайте первый заезд" />
          ) : (
            <ul className="route-trips">
              {routeTrips.map((t) => {
                const percent = readiness(t.id)
                const open = tasks.filter((x) => x.tripId === t.id && x.status !== 'done' && x.status !== 'archive').length
                const days = daysUntil(t.startDate)
                return (
                  <li key={t.id} className="route-trip" role="button" tabIndex={0}
                    onClick={() => navigate(`/trips/${t.id}`)}
                    onKeyDown={(e) => e.key === 'Enter' && navigate(`/trips/${t.id}`)}
                  >
                    <div className="route-trip__main">
                      <div className="route-trip__head">
                        <strong>{formatDateRange(t.startDate, t.endDate)}</strong>
                        <TripStatusBadge status={t.status} size="sm" />
                      </div>
                      <span className="hint">
                        {(t.participantIds || []).length}{' '}
                        {plural((t.participantIds || []).length, 'участник', 'участника', 'участников')} · {open} открытых задач
                        {days > 0 ? ` · старт через ${days} ${plural(days, 'день', 'дня', 'дней')}` : ''}
                      </span>
                    </div>
                    <span className={`route-trip__ready ${percent >= 80 ? 'is-success' : percent >= 50 ? 'is-warning' : 'is-danger'}`}>
                      {percent}%
                    </span>
                    <Icon name="chevron-right" size={16} />
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>

      {tripOpen && <TripFormModal open defaultRouteId={route.id} onClose={() => setTripOpen(false)} />}
    </div>
  )
}
