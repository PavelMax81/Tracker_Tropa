import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/StoreContext'
import Icon from '../components/Icon'
import RoutePhoto from '../components/RoutePhoto'
import EmptyState from '../components/EmptyState'
import { locationTypeLabel } from '../utils/constants'

// «Маршруты» — каталог туристических маршрутов-шаблонов
export default function RoutesPage() {
  const { routes, trips, tasks } = useStore()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  const filtered = routes.filter((r) =>
    `${r.name} ${r.region}`.toLowerCase().includes(query.trim().toLowerCase()),
  )

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h1 className="page__title">Маршруты</h1>
          <p className="page__subtitle">{routes.length} маршрутов-шаблонов компании</p>
        </div>
        <div className="page__header-actions">
          <span className="input-with-icon input-with-icon--plain">
            <Icon name="search" size={16} />
            <input
              className="input"
              placeholder="Поиск маршрута или региона…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Поиск маршрутов"
            />
          </span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="map" title="Маршруты не найдены" hint="Попробуйте другой запрос" />
      ) : (
        <div className="route-grid">
          {filtered.map((route) => {
            const routeTrips = trips.filter((t) => t.routeId === route.id)
            const upcoming = routeTrips
              .filter((t) => t.status !== 'archived' && t.status !== 'done')
              .sort((a, b) => (a.startDate < b.startDate ? -1 : 1))
            const routeTasks = tasks.filter((t) =>
              routeTrips.some((rt) => rt.id === t.tripId),
            )
            const openTasks = routeTasks.filter((t) => t.status !== 'done' && t.status !== 'archive')

            return (
              <article
                key={route.id}
                className="route-card"
                role="button"
                tabIndex={0}
                onClick={() => navigate(`/routes/${route.id}`)}
                onKeyDown={(e) => e.key === 'Enter' && navigate(`/routes/${route.id}`)}
              >
                <RoutePhoto route={route} className="route-card__photo">
                  <span className="route-card__difficulty">{route.difficulty}</span>
                </RoutePhoto>

                <div className="route-card__body">
                  <h3 className="route-card__name">{route.name}</h3>
                  <div className="route-card__meta">
                    <span><Icon name="map" size={14} /> {route.region}</span>
                    <span><Icon name="calendar" size={14} /> {route.days} дней</span>
                    <span><Icon name="mountain" size={14} /> {route.locations.length} точек</span>
                  </div>
                  <p className="route-card__summary">{route.summary}</p>
                  <div className="route-card__foot">
                    <span className="route-card__stat">
                      <Icon name="tent" size={14} /> {routeTrips.length} заездов
                    </span>
                    <span className={`route-card__stat ${openTasks.length ? 'is-warning' : ''}`}>
                      <Icon name="check-square" size={14} /> {openTasks.length} задач
                    </span>
                    {upcoming[0] && (
                      <span className="route-card__stat is-success">
                        <Icon name="clock" size={14} /> ближайший {upcoming[0].startDate}
                      </span>
                    )}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
