import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/StoreContext'
import Icon from '../components/Icon'
import EmptyState from '../components/EmptyState'
import { formatDate, formatDateRange } from '../utils/dates'
import { fullName } from '../utils/helpers'
import { canViewTask, canViewTrip, canArchiveTask, canManageTrips, canDeleteTaskPermanently } from '../utils/permissions'

// «Архив» — архивные задачи и заезды с возможностью восстановления
export default function ArchivePage() {
  const { tasks, trips, routes, users, getRoute, getUser, moveTask, updateTrip, deleteTask, askConfirm, currentUser } = useStore()
  const navigate = useNavigate()
  const [tab, setTab] = useState('tasks')

  // Быстрый поиск и фильтры (ТЗ 3.3.4: год, маршрут, гид, оценка)
  const [query, setQuery] = useState('')
  const [year, setYear] = useState('all')
  const [routeId, setRouteId] = useState('all')
  const [guideId, setGuideId] = useState('all')
  const [rating, setRating] = useState('all')

  // Гид видит в архиве только свои задачи и заезды
  const archivedTasks = tasks
    .filter((t) => t.status === 'archive' && canViewTask(currentUser, t, t.tripId ? trips.find((x) => x.id === t.tripId) || null : null))
    .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))
  const archivedTrips = trips
    .filter((t) => t.status === 'archived' && canViewTrip(currentUser, t))
    .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))

  const q = query.trim().toLowerCase()

  const filteredTasks = archivedTasks.filter((t) => {
    if (!q) return true
    const trip = t.tripId ? trips.find((x) => x.id === t.tripId) : null
    const route = trip ? getRoute(trip.routeId) : null
    return `${t.key} ${t.title} ${route?.name || ''}`.toLowerCase().includes(q)
  })

  const filteredTrips = archivedTrips.filter((t) => {
    if (year !== 'all' && !t.startDate.startsWith(year)) return false
    if (routeId !== 'all' && t.routeId !== routeId) return false
    if (guideId !== 'all' && !(t.guideIds || []).includes(guideId)) return false
    if (rating === 'none' && t.rating) return false
    if (rating === '4.5plus' && !(t.rating >= 4.5)) return false
    if (rating === '4plus' && !(t.rating >= 4)) return false
    if (q) {
      const route = getRoute(t.routeId)
      const guides = (t.guideIds || []).map(getUser).filter(Boolean)
      const hay = `${route?.name || ''} ${guides.map((g) => fullName(g)).join(' ')} ${t.notes || ''}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })

  const years = [...new Set(archivedTrips.map((t) => t.startDate.slice(0, 4)))].sort()
  const guideIds = [...new Set(archivedTrips.flatMap((t) => t.guideIds || []))]

  const filtersActive =
    q || year !== 'all' || routeId !== 'all' || guideId !== 'all' || rating !== 'all'

  const resetFilters = () => {
    setQuery('')
    setYear('all')
    setRouteId('all')
    setGuideId('all')
    setRating('all')
  }

  const restoreTask = async (task) => {
    const ok = await askConfirm({
      title: 'Восстановить задачу?',
      message: `${task.key} вернётся в колонку «К планированию».`,
      confirmText: 'Восстановить',
      danger: false,
    })
    if (ok) moveTask(task.id, 'backlog')
  }

  const restoreTrip = async (trip) => {
    const route = getRoute(trip.routeId)
    const ok = await askConfirm({
      title: 'Восстановить заезд?',
      message: `${route?.name || 'Заезд'} (${formatDateRange(trip.startDate, trip.endDate)}) получит статус «Планируется».`,
      confirmText: 'Восстановить',
      danger: false,
    })
    if (ok) updateTrip(trip.id, { status: 'planning' })
  }

  const purgeTask = async (task) => {
    const ok = await askConfirm({
      title: 'Удалить навсегда?',
      message: `${task.key}: ${task.title}. Отменить действие будет нельзя.`,
      confirmText: 'Удалить',
    })
    if (ok) deleteTask(task.id)
  }

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h1 className="page__title">Архив</h1>
          <p className="page__subtitle">
            {archivedTasks.length} задач и {archivedTrips.length} заездов на хранении
          </p>
        </div>
        <div className="page__header-actions">
          <div className="seg" role="tablist">
            <button type="button" className={`seg__btn ${tab === 'tasks' ? 'active' : ''}`} onClick={() => setTab('tasks')}>
              Задачи ({archivedTasks.length})
            </button>
            <button type="button" className={`seg__btn ${tab === 'trips' ? 'active' : ''}`} onClick={() => setTab('trips')}>
              Заезды ({archivedTrips.length})
            </button>
          </div>
        </div>
      </div>

      <div className="archive-filters">
        <span className="input-with-icon input-with-icon--plain archive-filters__search">
          <Icon name="search" size={16} />
          <input
            className="input"
            placeholder="Быстрый поиск…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Быстрый поиск по архиву"
          />
        </span>

        {tab === 'trips' && (
          <>
            <select className="input input--sm" value={year} onChange={(e) => setYear(e.target.value)} aria-label="Фильтр по году">
              <option value="all">Все годы</option>
              {years.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>

            <select className="input input--sm" value={routeId} onChange={(e) => setRouteId(e.target.value)} aria-label="Фильтр по маршруту">
              <option value="all">Все маршруты</option>
              {routes.map((r) => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>

            <select className="input input--sm" value={guideId} onChange={(e) => setGuideId(e.target.value)} aria-label="Фильтр по гиду">
              <option value="all">Все гиды</option>
              {guideIds.map((id) => {
                const g = getUser(id)
                return g ? (
                  <option key={id} value={id}>{fullName(g)}</option>
                ) : null
              })}
            </select>

            <select className="input input--sm" value={rating} onChange={(e) => setRating(e.target.value)} aria-label="Фильтр по оценке">
              <option value="all">Любая оценка</option>
              <option value="4.5plus">★ 4.5 и выше</option>
              <option value="4plus">★ 4 и выше</option>
              <option value="none">Без оценки</option>
            </select>
          </>
        )}

        {filtersActive && (
          <button type="button" className="btn btn--ghost btn--sm" onClick={resetFilters}>
            <Icon name="x" size={14} /> Сбросить
          </button>
        )}

        <span className="hint archive-filters__count">
          Показано {tab === 'tasks' ? filteredTasks.length : filteredTrips.length} из{' '}
          {tab === 'tasks' ? archivedTasks.length : archivedTrips.length}
        </span>
      </div>

      {tab === 'tasks' && (
        <section className="panel">
          {archivedTasks.length === 0 ? (
            <EmptyState icon="archive" title="Архив задач пуст" hint="Задачи со статусом «Архив» появятся здесь" />
          ) : filteredTasks.length === 0 ? (
            <EmptyState
              icon="search"
              title="Ничего не найдено"
              hint="Измените поисковый запрос"
              action={
                <button type="button" className="btn btn--soft" onClick={resetFilters}>
                  Сбросить фильтры
                </button>
              }
            />
          ) : (
            <div className="archive-table">
              <div className="archive-table__head">
                <span>Ключ</span>
                <span>Задача</span>
                <span>Заезд</span>
                <span>Ответственный</span>
                <span>Срок</span>
                <span>Обновлена</span>
                <span />
              </div>
              {filteredTasks.map((t) => {
                const trip = t.tripId ? trips.find((x) => x.id === t.tripId) : null
                const route = trip ? getRoute(trip.routeId) : null
                return (
                  <div key={t.id} className="archive-table__row">
                    <span className="tcard__key">{t.key}</span>
                    <span className="archive-table__title" title={t.title}>{t.title}</span>
                    <span className="hint">{route ? route.name : '—'}</span>
                    <span className="hint">{fullName(getUser(t.assigneeId))}</span>
                    <span className="hint">{t.deadline ? formatDate(t.deadline) : '—'}</span>
                    <span className="hint">{t.updatedAt ? formatDate(t.updatedAt.slice(0, 10)) : '—'}</span>
                    <span className="archive-table__actions">
                      <button
                        type="button"
                        className="btn btn--soft btn--sm"
                        onClick={() => restoreTask(t)}
                        disabled={!canArchiveTask(currentUser, t)}
                        title={canArchiveTask(currentUser, t) ? undefined : 'Восстанавливает исполнитель или координатор'}
                      >
                        <Icon name="refresh" size={14} /> Восстановить
                      </button>
                      <button
                        type="button"
                        className="btn btn--danger-ghost btn--sm"
                        onClick={() => purgeTask(t)}
                        disabled={!canDeleteTaskPermanently(currentUser)}
                        title={!canDeleteTaskPermanently(currentUser) ? 'Доступно администратору' : 'Удалить навсегда'}
                      >
                        <Icon name="trash" size={14} />
                      </button>
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      )}

      {tab === 'trips' && (
        <section className="panel">
          {archivedTrips.length === 0 ? (
            <EmptyState icon="tent" title="Архив заездов пуст" hint="Заезды со статусом «Архивный» появятся здесь" />
          ) : filteredTrips.length === 0 ? (
            <EmptyState
              icon="search"
              title="Ничего не найдено"
              hint="Нет заездов по выбранным фильтрам"
              action={
                <button type="button" className="btn btn--soft" onClick={resetFilters}>
                  Сбросить фильтры
                </button>
              }
            />
          ) : (
            <div className="archive-table">
              <div className="archive-table__head">
                <span>Маршрут</span>
                <span>Даты</span>
                <span>Гиды</span>
                <span>Участники</span>
                <span>Оценка</span>
                <span />
              </div>
              {filteredTrips.map((t) => {
                const route = getRoute(t.routeId)
                const guides = (t.guideIds || []).map(getUser).filter(Boolean)
                return (
                  <div key={t.id} className="archive-table__row">
                    <span className="archive-table__title">{route ? route.name : '—'}</span>
                    <span className="hint">{formatDateRange(t.startDate, t.endDate)}</span>
                    <span className="hint">{guides.map((g) => g.firstName).join(', ') || '—'}</span>
                    <span className="hint">{(t.participantIds || []).length}</span>
                    <span className="hint">{t.rating ? `★ ${t.rating}` : '—'}</span>
                    <span className="archive-table__actions">
                      <button type="button" className="btn btn--soft btn--sm" onClick={() => navigate(`/trips/${t.id}`)}>
                        <Icon name="eye" size={14} /> Открыть
                      </button>
                      <button
                        type="button"
                        className="btn btn--soft btn--sm"
                        onClick={() => restoreTrip(t)}
                        disabled={!canManageTrips(currentUser)}
                        title={canManageTrips(currentUser) ? undefined : 'Восстанавливает координатор'}
                      >
                        <Icon name="refresh" size={14} /> Восстановить
                      </button>
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      )}

      <p className="hint archive-note">
        <Icon name="info" size={14} /> Восстановление возвращает объект в рабочий список с базовым статусом.
      </p>
    </div>
  )
}
