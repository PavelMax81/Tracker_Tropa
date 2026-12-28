import { useMemo, useState } from 'react'
import { useStore } from '../store/StoreContext'
import KanbanBoard from '../components/KanbanBoard'
import TaskQuickView from '../components/TaskQuickView'
import TaskFormModal from '../components/TaskFormModal'
import Icon from '../components/Icon'
import EmptyState from '../components/EmptyState'
import { TASK_TYPES, PRIORITIES, SWIMLANES } from '../utils/constants'
import { fullName } from '../utils/helpers'
import { canCreateTask, canViewTask, canViewTrip } from '../utils/permissions'

// «Доска задач» — колонки по статусам, группировки,
// фильтры, перетаскивание и боковая панель задачи.
export default function BoardPage() {
  const { tasks, users, trips, getRoute, getTrip, moveTask, createTask, updateTask, currentUser } = useStore()

  const [query, setQuery] = useState('')
  const [swimlane, setSwimlane] = useState('none')
  const [assigneeId, setAssigneeId] = useState('all')
  const [tripId, setTripId] = useState('all')
  const [type, setType] = useState('all')
  const [priority, setPriority] = useState('all')

  const [selectedId, setSelectedId] = useState(null)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return tasks.filter((t) => {
      if (t.status === 'archive') return false
      // Гид видит только задачи своих заездов и свои; бухгалтер — все (просмотр)
      if (!canViewTask(currentUser, t, getTrip(t.tripId))) return false
      if (q && !(`${t.key} ${t.title} ${t.description || ''}`.toLowerCase().includes(q))) return false
      if (assigneeId !== 'all' && (t.assigneeId || 'none') !== assigneeId) return false
      if (tripId !== 'all' && (t.tripId || 'none') !== tripId) return false
      if (type !== 'all' && t.type !== type) return false
      if (priority !== 'all' && t.priority !== priority) return false
      return true
    })
  }, [tasks, currentUser, getTrip, query, assigneeId, tripId, type, priority])

  const selectedTask = selectedId ? tasks.find((t) => t.id === selectedId) || null : null
  const visibleTrips = trips.filter((t) => canViewTrip(currentUser, t))
  const openCount = filtered.filter((t) => t.status !== 'done').length

  const resetFilters = () => {
    setQuery('')
    setAssigneeId('all')
    setTripId('all')
    setType('all')
    setPriority('all')
  }

  const filtersActive =
    query || assigneeId !== 'all' || tripId !== 'all' || type !== 'all' || priority !== 'all'

  const openCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const openEdit = (task) => {
    setEditing(task)
    setFormOpen(true)
  }

  return (
    <div className={`page page--board ${selectedTask ? 'has-qv' : ''}`}>
      <div className="page__header">
        <div>
          <h1 className="page__title">Доска задач</h1>
          <p className="page__subtitle">
            {openCount} открытых задач · {filtered.length} показано
          </p>
        </div>
        <div className="page__header-actions">
          {canCreateTask(currentUser) && (
            <button type="button" className="btn btn--primary" onClick={openCreate}>
              <Icon name="plus" size={16} /> Новая задача
            </button>
          )}
        </div>
      </div>

      <div className="board-filters">
        <span className="input-with-icon input-with-icon--plain board-filters__search">
          <Icon name="search" size={16} />
          <input
            className="input"
            placeholder="Поиск по названию или ключу…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Поиск задач"
          />
        </span>

        <select className="input input--sm" value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)} aria-label="Фильтр по ответственному">
          <option value="all">Все исполнители</option>
          <option value="none">Не назначен</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>{fullName(u)}</option>
          ))}
        </select>

        <select className="input input--sm" value={tripId} onChange={(e) => setTripId(e.target.value)} aria-label="Фильтр по заезду">
          <option value="all">Все заезды</option>
          <option value="none">Без заезда</option>
          {visibleTrips.map((t) => {
            const r = getRoute(t.routeId)
            return (
              <option key={t.id} value={t.id}>
                {r ? r.name : t.id} · {t.startDate}
              </option>
            )
          })}
        </select>

        <select className="input input--sm" value={type} onChange={(e) => setType(e.target.value)} aria-label="Фильтр по типу">
          <option value="all">Все типы</option>
          {TASK_TYPES.map((t) => (
            <option key={t.id} value={t.id}>{t.label}</option>
          ))}
        </select>

        <select className="input input--sm" value={priority} onChange={(e) => setPriority(e.target.value)} aria-label="Фильтр по приоритету">
          <option value="all">Все приоритеты</option>
          {PRIORITIES.map((p) => (
            <option key={p.id} value={p.id}>{p.label}</option>
          ))}
        </select>

        <select className="input input--sm" value={swimlane} onChange={(e) => setSwimlane(e.target.value)} aria-label="Группировка задач">
          {SWIMLANES.map((s) => (
            <option key={s.id} value={s.id}>{s.label}</option>
          ))}
        </select>

        {filtersActive && (
          <button type="button" className="btn btn--ghost btn--sm" onClick={resetFilters}>
            <Icon name="x" size={14} /> Сбросить
          </button>
        )}
      </div>

      {filtered.length === 0 && filtersActive ? (
        <EmptyState
          icon="search"
          title="Ничего не найдено"
          hint="Попробуйте изменить фильтры или поисковый запрос"
          action={
            <button type="button" className="btn btn--soft" onClick={resetFilters}>
              Сбросить фильтры
            </button>
          }
        />
      ) : (
        <KanbanBoard
          tasks={filtered}
          onMove={moveTask}
          onOpen={(t) => setSelectedId(t.id)}
          swimlane={swimlane}
        />
      )}

      {selectedTask && (
        <TaskQuickView
          task={selectedTask}
          onClose={() => setSelectedId(null)}
          onEdit={openEdit}
        />
      )}

      {formOpen && (
        <TaskFormModal
          open
          task={editing}
          defaultTripId={tripId !== 'all' && tripId !== 'none' ? tripId : ''}
          onClose={() => {
            setFormOpen(false)
            setEditing(null)
          }}
        />
      )}
    </div>
  )
}
