import { useMemo, useState } from 'react'
import { useStore } from '../store/StoreContext'
import Icon from '../components/Icon'
import Avatar from '../components/Avatar'
import EmptyState from '../components/EmptyState'
import { PRIORITIES } from '../utils/constants'
import { addDays, formatDate, parseISODate, diffDays, toLocalISO } from '../utils/dates'
import { fullName } from '../utils/helpers'
import { canViewTrip } from '../utils/permissions'

const LABEL_W = 210
const ROW_H = 34

// «Маршрут» — диаграмма Ганта заезда: ось дней с зумом по часам,
// строки локаций и задач, вехи, зависимости, критический путь, слой «Люди».
export default function GanttPage() {
  const { trips, tasks, getRoute, users, getUser, currentUser } = useStore()

  // Гид видит только свои заезды
  const visTrips = trips.filter((t) => canViewTrip(currentUser, t))

  const initialTrip =
    visTrips.find((t) => t.status === 'active') ||
    visTrips.find((t) => t.status !== 'archived' && t.status !== 'done') ||
    visTrips[0]

  const [tripId, setTripId] = useState(initialTrip?.id || '')
  const [zoom, setZoom] = useState('days') // days | hours
  const [dayIdx, setDayIdx] = useState(0)
  const [showPeople, setShowPeople] = useState(true)
  const [showCritical, setShowCritical] = useState(true)

  const trip = visTrips.find((t) => t.id === tripId) || null
  const route = trip ? getRoute(trip.routeId) : null

  const tripTasks = useMemo(() => {
    if (!trip) return []
    return tasks
      .filter((t) => t.tripId === trip.id && t.status !== 'archive')
      .sort((a, b) => (a.deadline || '9999') < (b.deadline || '9999') ? -1 : 1)
  }, [tasks, trip])

  if (!trip || !route) {
    return (
      <div className="page">
        <div className="page__header">
          <div>
            <h1 className="page__title">Маршрут</h1>
            <p className="page__subtitle">Диаграмма Ганта заезда</p>
          </div>
        </div>
        <EmptyState icon="route" title="Нет заездов для диаграммы" hint="Создайте заезд в разделе «Заезды»" />
      </div>
    )
  }

  const start = parseISODate(trip.startDate)
  const end = parseISODate(trip.endDate)
  const totalDays = Math.max(1, diffDays(start, end) + 1)
  const days = Array.from({ length: totalDays }, (_, i) => addDays(start, i))

  const dayOf = (iso) => {
    const d = parseISODate(iso)
    if (!d) return 0
    return Math.min(totalDays, Math.max(0, diffDays(start, d)))
  }

  // Вехи: старт, высшая точка (последний перевал), финиш
  const passes = route.locations.filter((l) => l.type === 'pass')
  const highPoint = passes.length ? passes[passes.length - 1] : route.locations[route.locations.length - 1]
  const milestones = [
    { id: 'start', label: 'Старт', day: 0, icon: 'flag' },
    { id: 'peak', label: 'Высшая точка', day: highPoint ? Math.max(0, highPoint.day - 1) : Math.floor(totalDays / 2), icon: 'mountain' },
    { id: 'finish', label: 'Финиш', day: totalDays - 1, icon: 'target' },
  ]

  const isCriticalTask = (t) => t.priority === 'critical' || t.priority === 'high'

  // Позиции задач (в долях ширины оси)
  const taskRows = tripTasks.map((t) => {
    const startIdx = Math.min(dayOf(t.createdAt ? t.createdAt.slice(0, 10) : trip.startDate), dayOf(t.deadline || trip.startDate))
    const endIdx = Math.max(dayOf(t.deadline || trip.startDate), startIdx) + 1
    return { task: t, startIdx, endIdx: Math.min(endIdx, totalDays) }
  })

  // Зависимости: цепочка «после» по дедлайну
  const edges = []
  for (let i = 0; i < taskRows.length - 1; i += 1) {
    const from = taskRows[i]
    const to = taskRows[i + 1]
    edges.push({
      id: `${from.task.id}->${to.task.id}`,
      x1: (from.endIdx / totalDays) * 100,
      y1: i * ROW_H + ROW_H / 2,
      x2: (to.startIdx / totalDays) * 100,
      y2: (i + 1) * ROW_H + ROW_H / 2,
      critical: isCriticalTask(from.task) && isCriticalTask(to.task),
    })
  }

  const pct = (idx) => (idx / totalDays) * 100

  const guides = (trip.guideIds || []).map(getUser).filter(Boolean)

  return (
    <div className="page page--gantt">
      <div className="page__header">
        <div>
          <h1 className="page__title">Маршрут</h1>
          <p className="page__subtitle">
            {route.name} · {formatDate(trip.startDate)} — {formatDate(trip.endDate)} · {totalDays} дней
          </p>
        </div>
        <div className="page__header-actions">
          <select className="input input--sm" value={tripId} onChange={(e) => { setTripId(e.target.value); setDayIdx(0) }} aria-label="Заезд">
            {visTrips
              .filter((t) => t.status !== 'archived')
              .map((t) => {
                const r = getRoute(t.routeId)
                return (
                  <option key={t.id} value={t.id}>
                    {r ? r.name : t.id} · {t.startDate}
                  </option>
                )
              })}
          </select>
          <div className="seg" role="tablist" aria-label="Масштаб">
            <button type="button" className={`seg__btn ${zoom === 'days' ? 'active' : ''}`} onClick={() => setZoom('days')}>
              Дни
            </button>
            <button type="button" className={`seg__btn ${zoom === 'hours' ? 'active' : ''}`} onClick={() => setZoom('hours')}>
              Часы
            </button>
          </div>
          <button
            type="button"
            className={`layer-toggle ${showPeople ? 'is-active' : ''}`}
            aria-pressed={showPeople}
            onClick={() => setShowPeople((v) => !v)}
          >
            <span className="layer-toggle__dot" /> Люди
          </button>
          <button
            type="button"
            className={`layer-toggle layer-toggle--critical ${showCritical ? 'is-active' : ''}`}
            aria-pressed={showCritical}
            onClick={() => setShowCritical((v) => !v)}
          >
            <span className="layer-toggle__dot" /> Критический путь
          </button>
        </div>
      </div>

      {zoom === 'days' ? (
        <div className="gantt">
          <div className="gantt__legend">
            <span className="gantt__legend-item"><span className="gantt__diamond" /> Веха</span>
            <span className="gantt__legend-item"><span className="gantt__swatch gantt__swatch--loc" /> Локация</span>
            <span className="gantt__legend-item"><span className="gantt__swatch gantt__swatch--task" /> Задача</span>
            <span className="gantt__legend-item"><span className="gantt__swatch gantt__swatch--crit" /> Критический путь</span>
            <span className="gantt__legend-item"><span className="gantt__swatch gantt__swatch--people" /> Люди</span>
          </div>

          <div className="gantt__scroll">
            <div className="gantt__inner" style={{ minWidth: LABEL_W + totalDays * 76 }}>
              {/* Ось дней */}
              <div className="gantt__axis">
                <div className="gantt__label-cell" style={{ width: LABEL_W }}>
                  <Icon name="calendar" size={14} /> Ось маршрута
                </div>
                <div className="gantt__track gantt__axis-track">
                  {days.map((d, i) => (
                    <div key={i} className={`gantt__axis-cell ${i === 0 ? 'is-start' : ''} ${i === totalDays - 1 ? 'is-finish' : ''}`}>
                      <strong>{d.getDate()}</strong>
                      <span>{d.toLocaleDateString('ru-RU', { month: 'short' }).replace('.', '')}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Вехи */}
              <div className="gantt__row gantt__row--milestones">
                <div className="gantt__label-cell" style={{ width: LABEL_W }}>
                  <Icon name="flag" size={14} /> Вехи
                </div>
                <div className="gantt__track">
                  {milestones.map((m) => (
                    <div
                      key={m.id}
                      className={`gantt__milestone ${m.id === 'peak' ? 'is-peak' : ''}`}
                      style={{ left: `${pct(m.day)}%` }}
                      title={`${m.label}: ${formatDate(toLocalISO(addDays(start, m.day)))}`}
                    >
                      <span className="gantt__diamond" />
                      <span className="gantt__milestone-label">{m.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Локации */}
              <div className="gantt__section-title">
                <Icon name="map" size={14} /> Локации маршрута
              </div>
              {route.locations.map((loc) => {
                const idx = Math.max(0, Math.min(totalDays - 1, loc.day - 1))
                return (
                  <div key={loc.id} className="gantt__row">
                    <div className="gantt__label-cell" style={{ width: LABEL_W }}>
                      <Icon name={locIcon(loc.type)} size={14} /> {loc.name}
                      <span className="gantt__label-hint">день {loc.day}</span>
                    </div>
                    <div className="gantt__track">
                      <div
                        className={`gantt__bar gantt__bar--loc gantt__bar--${loc.type}`}
                        style={{ left: `${pct(idx)}%`, width: `${(1 / totalDays) * 100}%` }}
                        title={`${loc.name} — день ${loc.day}`}
                      />
                      <div
                        className="gantt__loc-line"
                        style={{ left: `${pct(idx)}%`, width: `${((totalDays - 1 - idx) / totalDays) * 100}%` }}
                      />
                    </div>
                  </div>
                )
              })}

              {/* Задачи + зависимости */}
              <div className="gantt__section-title">
                <Icon name="check-square" size={14} /> Задачи заезда
                <span className="hint">· стрелки — зависимости «после»</span>
              </div>
              <div className="gantt__tasks">
                <svg
                  className="gantt__arrows"
                  viewBox={`0 0 100 ${Math.max(1, taskRows.length) * ROW_H}`}
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <defs>
                    <marker id="gantt-arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                      <path d="M0,0 L6,3 L0,6 z" fill="currentColor" />
                    </marker>
                    <marker id="gantt-arrow-crit" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                      <path d="M0,0 L6,3 L0,6 z" fill="currentColor" />
                    </marker>
                  </defs>
                  {edges.map((e) => {
                    if (!showCritical && e.critical) return null
                    const midX = e.x1 + (e.x2 - e.x1) / 2
                    return (
                      <path
                        key={e.id}
                        className={`gantt__arrow ${e.critical && showCritical ? 'is-critical' : ''}`}
                        d={`M ${e.x1} ${e.y1} H ${midX} V ${e.y2} H ${Math.max(e.x2, e.x1 + 0.5)}`}
                        markerEnd={e.critical && showCritical ? 'url(#gantt-arrow-crit)' : 'url(#gantt-arrow)'}
                        vectorEffect="non-scaling-stroke"
                      />
                    )
                  })}
                </svg>

                {taskRows.map(({ task, startIdx, endIdx }, i) => {
                  const crit = showCritical && isCriticalTask(task)
                  const width = Math.max(((endIdx - startIdx) / totalDays) * 100, 2)
                  return (
                    <div key={task.id} className="gantt__row" style={{ height: ROW_H }}>
                      <div className="gantt__label-cell" style={{ width: LABEL_W }}>
                        <span className="gantt__task-key">{task.key}</span>
                        <span className="gantt__task-title" title={task.title}>{task.title}</span>
                      </div>
                      <div className="gantt__track">
                        <div
                          className={`gantt__bar gantt__bar--task ${crit ? 'is-critical' : ''} priority-${task.priority}`}
                          style={{ left: `${pct(startIdx)}%`, width: `${width}%` }}
                          title={`${task.key}: ${task.title} (срок ${formatDate(task.deadline)})`}
                        >
                          <span className="gantt__bar-label">{task.title}</span>
                        </div>
                      </div>
                    </div>
                  )
                })}
                {taskRows.length === 0 && (
                  <div className="gantt__row">
                    <div className="gantt__label-cell" style={{ width: LABEL_W }}>—</div>
                    <div className="gantt__track"><span className="hint">Задач к отображению нет</span></div>
                  </div>
                )}
              </div>

              {/* Люди */}
              {showPeople && (
                <>
                  <div className="gantt__section-title">
                    <Icon name="users" size={14} /> Люди на маршруте
                  </div>
                  {(trip.assignments || []).length === 0 && (
                    <div className="gantt__row">
                      <div className="gantt__label-cell" style={{ width: LABEL_W }}>—</div>
                      <div className="gantt__track"><span className="hint">Назначения не проставлены</span></div>
                    </div>
                  )}
                  {(trip.assignments || []).map((a) => {
                    const user = getUser(a.userId)
                    const daysList = a.days || []
                    if (!user || daysList.length === 0) return null
                    const min = Math.min(...daysList)
                    const max = Math.max(...daysList)
                    return (
                      <div key={a.userId} className="gantt__row">
                        <div className="gantt__label-cell" style={{ width: LABEL_W }}>
                          <Avatar user={user} size={20} />
                          <span className="gantt__task-title">{fullName(user)}</span>
                          <span className="gantt__label-hint">{daysList.length} дн.</span>
                        </div>
                        <div className="gantt__track">
                          <div
                            className="gantt__bar gantt__bar--people"
                            style={{ left: `${pct(min)}%`, width: `${((max - min + 1) / totalDays) * 100}%` }}
                            title={`${fullName(user)}: дни ${daysList.map((d) => d + 1).join(', ')}`}
                          />
                          {daysList
                            .filter((d) => d !== min && d !== max)
                            .map((d) => (
                              <span key={d} className="gantt__people-gap" style={{ left: `${pct(d)}%` }} title={`Свободный день ${d + 1}`} />
                            ))}
                        </div>
                      </div>
                    )
                  })}
                </>
              )}
            </div>
          </div>
        </div>
      ) : (
        <HoursView
          days={days}
          dayIdx={dayIdx}
          setDayIdx={setDayIdx}
          tasks={tripTasks}
          milestones={milestones}
          showCritical={showCritical}
          isCriticalTask={isCriticalTask}
        />
      )}

      <div className="gantt__footer">
        <span className="hint">
          <Icon name="info" size={14} /> Стрелки показывают порядок выполнения: задача начинается после предыдущей.
        </span>
        <div className="gantt__guides">
          <span className="hint">На заезде:</span>
          {guides.map((g) => (
            <span key={g.id} className="gantt__guide">
              <Avatar user={g} size={22} /> {fullName(g)}
            </span>
          ))}
          {guides.length === 0 && <span className="hint">гиды не назначены</span>}
        </div>
      </div>
    </div>
  )
}

// Зум по часам: один день, ось 00:00–24:00
function HoursView({ days, dayIdx, setDayIdx, tasks, milestones, showCritical, isCriticalTask }) {
  const date = days[Math.min(dayIdx, days.length - 1)]
  const iso = toLocalISO(date)
  const dayTasks = tasks.filter((t) => t.deadline === iso)
  const HOURS = Array.from({ length: 24 }, (_, i) => i)
  const pctH = (h) => (h / 24) * 100

  const dayMilestones = milestones.filter((m) => m.day === dayIdx)

  return (
    <div className="gantt gantt--hours">
      <div className="gantt__hours-nav">
        <button type="button" className="icon-btn" onClick={() => setDayIdx(Math.max(0, dayIdx - 1))} aria-label="Предыдущий день">
          <Icon name="chevron-left" size={18} />
        </button>
        <strong>
          {date.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' })}
        </strong>
        <button
          type="button"
          className="icon-btn"
          onClick={() => setDayIdx(Math.min(days.length - 1, dayIdx + 1))}
          aria-label="Следующий день"
        >
          <Icon name="chevron-right" size={18} />
        </button>
        <span className="hint">день {dayIdx + 1} из {days.length}</span>
      </div>

      <div className="gantt__scroll">
        <div className="gantt__inner" style={{ minWidth: LABEL_W + 24 * 56 }}>
          <div className="gantt__axis">
            <div className="gantt__label-cell" style={{ width: LABEL_W }}>
              <Icon name="clock" size={14} /> Часы дня
            </div>
            <div className="gantt__track gantt__axis-track gantt__axis-track--hours">
              {HOURS.map((h) => (
                <div key={h} className={`gantt__axis-cell ${h % 6 === 0 ? 'is-mark' : ''}`}>
                  <strong>{String(h).padStart(2, '0')}</strong>
                </div>
              ))}
            </div>
          </div>

          {dayMilestones.length > 0 && (
            <div className="gantt__row gantt__row--milestones">
              <div className="gantt__label-cell" style={{ width: LABEL_W }}>
                <Icon name="flag" size={14} /> Вехи дня
              </div>
              <div className="gantt__track">
                {dayMilestones.map((m) => (
                  <div key={m.id} className="gantt__milestone" style={{ left: `${pctH(m.id === 'start' ? 8 : m.id === 'finish' ? 18 : 12)}%` }}>
                    <span className="gantt__diamond" />
                    <span className="gantt__milestone-label">{m.label}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="gantt__section-title">
            <Icon name="check-square" size={14} /> Задачи дня
            <span className="hint">· рабочее окно 09:00–18:00</span>
          </div>

          {dayTasks.length === 0 ? (
            <div className="gantt__row">
              <div className="gantt__label-cell" style={{ width: LABEL_W }}>—</div>
              <div className="gantt__track"><span className="hint">На этот день задач нет</span></div>
            </div>
          ) : (
            dayTasks.map((t, i) => {
              const crit = showCritical && isCriticalTask(t)
              return (
                <div key={t.id} className="gantt__row" style={{ height: ROW_H }}>
                  <div className="gantt__label-cell" style={{ width: LABEL_W }}>
                    <span className="gantt__task-key">{t.key}</span>
                    <span className="gantt__task-title" title={t.title}>{t.title}</span>
                  </div>
                  <div className="gantt__track">
                    <div
                      className={`gantt__bar gantt__bar--task ${crit ? 'is-critical' : ''} priority-${t.priority}`}
                      style={{ left: `${pctH(9 + (i % 3))}%`, width: `${pctH(3)}%` }}
                      title={`${t.key}: ${t.title} — рабочее окно 09:00–18:00`}
                    >
                      <span className="gantt__bar-label">{t.title}</span>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}

function locIcon(type) {
  return { hut: 'homePin', pass: 'mountain', camp: 'tent', town: 'map' }[type] || 'map'
}
