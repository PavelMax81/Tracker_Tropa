import { useMemo, useState } from 'react'
import { useStore } from '../store/StoreContext'
import Icon from '../components/Icon'
import { StatusBadge, TripStatusBadge } from '../components/Badges'
import { CALENDAR_VIEWS, CALENDAR_LAYERS } from '../utils/constants'
import {
  addDays,
  formatDate,
  formatDateRange,
  monthMatrix,
  parseISODate,
  seasonOfMonth,
  todayISO,
  toLocalISO,
  weekDays,
  MONTHS_NOMINATIVE,
  MONTHS_GENITIVE,
  WEEKDAYS_SHORT,
} from '../utils/dates'
import { plural } from '../utils/helpers'
import { canViewTrip, canViewTask } from '../utils/permissions'

// «Сезон» — календарь компании: задачи, бронирования жилья и трансферы
// на четырёх масштабах (год, месяц, неделя, день) с сезонной подсветкой.
export default function CalendarPage() {
  const { trips, tasks, getRoute, readiness, currentUser } = useStore()
  const [view, setView] = useState('month')
  const [cursor, setCursor] = useState(() => new Date())
  const [layers, setLayers] = useState({ tasks: true, stays: true, transfers: true })

  const today = todayISO()

  // Гид видит только свои заезды и связанные задачи
  const visTrips = trips.filter((t) => canViewTrip(currentUser, t))
  const visTasks = tasks.filter((t) =>
    canViewTask(currentUser, t, trips.find((x) => x.id === t.tripId) || null),
  )

  // События конкретного дня
  const getEvents = (date) => {
    const iso = toLocalISO(date)
    const dayTasks = visTasks.filter((t) => t.deadline === iso && t.status !== 'archive')
    const stays = visTrips.filter(
      (t) => t.status !== 'archived' && iso >= t.startDate && iso <= t.endDate,
    )
    const transfers = visTasks.filter(
      (t) => t.type === 'transfer' && t.deadline === iso && t.status !== 'archive',
    )
    // Трансферы прибытия и отбытия — первый и последний день заезда
    visTrips.forEach((t) => {
      if (t.status === 'archived') return
      if (iso === t.startDate || iso === t.endDate) {
        transfers.push({
          id: `tf_${t.id}_${iso}`,
          title: `${iso === t.startDate ? 'Прибытие' : 'Отбытие'}: ${getRoute(t.routeId)?.name || 'заезд'}`,
          synthetic: true,
        })
      }
    })
    return { dayTasks, stays, transfers }
  }

  const toggleLayer = (id) => setLayers((l) => ({ ...l, [id]: !l[id] }))

  const shift = (dir) => {
    setCursor((c) => {
      if (view === 'year') return new Date(c.getFullYear() + dir, c.getMonth(), 1)
      if (view === 'month') return new Date(c.getFullYear(), c.getMonth() + dir, 1)
      if (view === 'week') return addDays(c, 7 * dir)
      return addDays(c, dir)
    })
  }
  const goToday = () => setCursor(new Date())

  const title = useMemo(() => {
    if (view === 'year') return String(cursor.getFullYear())
    if (view === 'month') return `${MONTHS_NOMINATIVE[cursor.getMonth()]} ${cursor.getFullYear()}`
    if (view === 'week') {
      const days = weekDays(cursor)
      return formatDateRange(toLocalISO(days[0]), toLocalISO(days[6]))
    }
    return `${cursor.getDate()} ${MONTHS_GENITIVE[cursor.getMonth()]} ${cursor.getFullYear()}`
  }, [view, cursor])

  const season = seasonOfMonth(cursor.getMonth())

  return (
    <div className={`page page--calendar season-${season}`}>
      <div className="page__header">
        <div>
          <h1 className="page__title">Сезон</h1>
          <p className="page__subtitle">Календарь заездов, задач и логистики</p>
        </div>
        <div className="page__header-actions cal-toolbar">
          <div className="cal-nav">
            <button type="button" className="icon-btn" onClick={() => shift(-1)} aria-label="Назад">
              <Icon name="chevron-left" size={18} />
            </button>
            <button type="button" className="btn btn--soft btn--sm" onClick={goToday}>
              Сегодня
            </button>
            <button type="button" className="icon-btn" onClick={() => shift(1)} aria-label="Вперёд">
              <Icon name="chevron-right" size={18} />
            </button>
            <strong className="cal-title">{title}</strong>
          </div>
          <div className="seg" role="tablist" aria-label="Масштаб календаря">
            {CALENDAR_VIEWS.map((v) => (
              <button
                key={v.id}
                type="button"
                role="tab"
                aria-selected={view === v.id}
                className={`seg__btn ${view === v.id ? 'active' : ''}`}
                onClick={() => setView(v.id)}
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="cal-layers">
        <span className="cal-layers__label">
          <Icon name="layers" size={15} /> Слои:
        </span>
        {CALENDAR_LAYERS.map((l) => (
          <button
            key={l.id}
            type="button"
            className={`layer-toggle layer-toggle--${l.id} ${layers[l.id] ? 'is-active' : ''}`}
            aria-pressed={layers[l.id]}
            onClick={() => toggleLayer(l.id)}
          >
            <span className="layer-toggle__dot" />
            {l.label}
          </button>
        ))}
        <span className="hint cal-layers__hint">
          <Icon name="info" size={14} /> Сезонная подсветка: холодный — синий, тёплый — зелёный
        </span>
      </div>

      {view === 'year' && (
        <YearGrid
          year={cursor.getFullYear()}
          trips={visTrips}
          getEvents={getEvents}
          layers={layers}
          onOpenMonth={(m) => {
            setCursor(new Date(cursor.getFullYear(), m, 1))
            setView('month')
          }}
        />
      )}

      {view === 'month' && (
        <MonthGrid
          cursor={cursor}
          today={today}
          getEvents={getEvents}
          layers={layers}
          getRoute={getRoute}
          onOpenDay={(d) => {
            setCursor(d)
            setView('day')
          }}
        />
      )}

      {view === 'week' && (
        <WeekGrid
          cursor={cursor}
          today={today}
          getEvents={getEvents}
          layers={layers}
          getRoute={getRoute}
          onOpenDay={(d) => {
            setCursor(d)
            setView('day')
          }}
        />
      )}

      {view === 'day' && (
        <DayView cursor={cursor} today={today} getEvents={getEvents} layers={layers} getRoute={getRoute} />
      )}

      <section className="panel">
        <div className="panel__header">
          <h2 className="panel__title">
            <Icon name="tent" size={17} /> Заезды сезона
          </h2>
        </div>
        <div className="cal-trips">
          {visTrips
            .filter((t) => t.status !== 'archived')
            .sort((a, b) => (a.startDate < b.startDate ? -1 : 1))
            .map((t) => {
              const r = getRoute(t.routeId)
              const percent = readiness(t.id)
              const m = parseISODate(t.startDate)?.getMonth() ?? 0
              return (
                <div key={t.id} className="cal-trip">
                  <span className={`cal-trip__season cal-trip__season--${seasonOfMonth(m)}`} />
                  <div className="cal-trip__main">
                    <strong>{r ? r.name : 'Маршрут'}</strong>
                    <span className="hint">{formatDateRange(t.startDate, t.endDate)}</span>
                  </div>
                  <TripStatusBadge status={t.status} size="sm" />
                  <span
                    className={`cal-trip__ready ${percent >= 80 ? 'is-success' : percent >= 50 ? 'is-warning' : 'is-danger'}`}
                  >
                    {percent}%
                  </span>
                </div>
              )
            })}
        </div>
      </section>
    </div>
  )
}

const routeName = (trip, getRoute) => getRoute(trip.routeId)?.name || 'Заезд'

// ── Год ────────────────────────────────────────────────────────
function YearGrid({ year, trips, getEvents, layers, onOpenMonth }) {
  return (
    <div className="cal-year">
      {MONTHS_NOMINATIVE.map((month, i) => {
        const season = seasonOfMonth(i)
        const first = new Date(year, i, 1)
        const last = new Date(year, i + 1, 0)

        const monthTrips = trips.filter(
          (t) => t.status !== 'archived' && t.startDate <= toLocalISO(last) && t.endDate >= toLocalISO(first),
        ).length

        let taskCount = 0
        for (let d = 1; d <= last.getDate(); d += 1) {
          taskCount += getEvents(new Date(year, i, d)).dayTasks.length
        }

        return (
          <button
            key={month}
            type="button"
            className={`cal-year__month season-${season}`}
            onClick={() => onOpenMonth(i)}
          >
            <span className="cal-year__name">{month}</span>
            <span className="cal-year__stats">
              <span title="Заезды">
                <Icon name="tent" size={13} /> {monthTrips}
              </span>
              <span title="Задачи">
                <Icon name="check-square" size={13} /> {taskCount}
              </span>
            </span>
            <span className="cal-year__bars">
              {monthTrips > 0 && (
                <span className="cal-year__bar cal-year__bar--trip" style={{ width: `${Math.min(100, monthTrips * 33)}%` }} />
              )}
              {layers.tasks && taskCount > 0 && (
                <span className="cal-year__bar cal-year__bar--task" style={{ width: `${Math.min(100, taskCount * 6)}%` }} />
              )}
            </span>
          </button>
        )
      })}
    </div>
  )
}

// ── Месяц ──────────────────────────────────────────────────────
function MonthGrid({ cursor, today, getEvents, layers, getRoute, onOpenDay }) {
  const cells = monthMatrix(cursor)
  const currentMonth = cursor.getMonth()

  return (
    <div className="cal-month">
      <div className="cal-month__weekdays">
        {WEEKDAYS_SHORT.map((d) => (
          <span key={d} className={d === 'Сб' || d === 'Вс' ? 'is-weekend' : ''}>
            {d}
          </span>
        ))}
      </div>
      <div className="cal-month__grid">
        {cells.map((date) => {
          const iso = toLocalISO(date)
          const inMonth = date.getMonth() === currentMonth
          const isToday = iso === today
          const ev = getEvents(date)
          const season = seasonOfMonth(date.getMonth())
          const visibleTasks = layers.tasks ? ev.dayTasks : []
          const visibleStays = layers.stays ? ev.stays : []
          const visibleTransfers = layers.transfers ? ev.transfers : []
          const total = visibleTasks.length + visibleStays.length + visibleTransfers.length

          return (
            <div
              key={iso}
              className={`cal-day season-${season} ${inMonth ? '' : 'is-out'} ${isToday ? 'is-today' : ''}`}
              onDoubleClick={() => onOpenDay(date)}
            >
              <button type="button" className="cal-day__num" onClick={() => onOpenDay(date)}>
                {date.getDate()}
                {isToday && <span className="cal-day__today-dot" />}
              </button>

              <div className="cal-day__events">
                {visibleStays.slice(0, 1).map((s) => (
                  <span
                    key={`s${s.id}`}
                    className="cal-ev cal-ev--stay"
                    title={`Заезд: ${routeName(s, getRoute)} · ${(s.participantIds || []).length} ${plural((s.participantIds || []).length, 'участник', 'участника', 'участников')}`}
                  >
                    <Icon name="homePin" size={11} /> {routeName(s, getRoute)}
                    <span className="cal-ev__count">{(s.participantIds || []).length}</span>
                  </span>
                ))}
                {visibleTransfers.slice(0, 1).map((t) => (
                  <span key={t.id} className="cal-ev cal-ev--transfer" title={t.title}>
                    <Icon name="bus" size={11} /> {t.title}
                  </span>
                ))}
                {visibleTasks.slice(0, 2).map((t) => (
                  <span
                    key={t.id}
                    className={`cal-ev cal-ev--task ${t.priority === 'critical' ? 'is-critical' : ''}`}
                    title={`${t.key}: ${t.title}`}
                  >
                    <Icon name="check-square" size={11} /> {t.title}
                  </span>
                ))}
                {visibleTasks.length > 2 && <span className="cal-ev cal-ev--more">+{visibleTasks.length - 2} ещё</span>}
                {total === 0 && <span className="cal-day__empty" />}
              </div>
            </div>
          )
        })}
      </div>
      <p className="hint cal-legend">
        <span className="cal-ev cal-ev--task">Задачи</span>
        <span className="cal-ev cal-ev--stay">Бронирование жилья</span>
        <span className="cal-ev cal-ev--transfer">Трансфер</span>
        <span>· двойной клик по дню — режим «День»</span>
      </p>
    </div>
  )
}

// ── Неделя ─────────────────────────────────────────────────────
function WeekGrid({ cursor, today, getEvents, layers, getRoute, onOpenDay }) {
  const days = weekDays(cursor)

  return (
    <div className="cal-week">
      {days.map((date, i) => {
        const iso = toLocalISO(date)
        const ev = getEvents(date)
        const isToday = iso === today
        const isWeekend = i >= 5
        const count = (layers.tasks ? ev.dayTasks.length : 0) +
          (layers.stays ? ev.stays.length : 0) +
          (layers.transfers ? ev.transfers.length : 0)

        return (
          <div key={iso} className={`cal-week__day ${isToday ? 'is-today' : ''} ${isWeekend ? 'is-weekend' : ''}`}>
            <button type="button" className="cal-week__head" onClick={() => onOpenDay(date)}>
              <span className="cal-week__weekday">{WEEKDAYS_SHORT[i]}</span>
              <strong>{date.getDate()}</strong>
            </button>
            <div className="cal-week__events">
              {layers.stays &&
                ev.stays.map((s) => (
                  <span
                    key={`s${s.id}`}
                    className="cal-ev cal-ev--stay"
                    title={`Заезд: ${routeName(s, getRoute)} · ${(s.participantIds || []).length} ${plural((s.participantIds || []).length, 'участник', 'участника', 'участников')}`}
                  >
                    <Icon name="homePin" size={11} /> {routeName(s, getRoute)}
                    <span className="cal-ev__count">{(s.participantIds || []).length}</span>
                  </span>
                ))}
              {layers.transfers &&
                ev.transfers.map((t) => (
                  <span key={t.id} className="cal-ev cal-ev--transfer">
                    <Icon name="bus" size={11} /> {t.title}
                  </span>
                ))}
              {layers.tasks &&
                ev.dayTasks.map((t) => (
                  <span key={t.id} className={`cal-ev cal-ev--task ${t.priority === 'critical' ? 'is-critical' : ''}`}>
                    <Icon name="check-square" size={11} /> {t.title}
                  </span>
                ))}
              {count === 0 && <span className="hint">Свободно</span>}
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ── День ───────────────────────────────────────────────────────
function DayView({ cursor, today, getEvents, layers, getRoute }) {
  const iso = toLocalISO(cursor)
  const ev = getEvents(cursor)
  const isToday = iso === today

  return (
    <div className="cal-day-view">
      <div className={`cal-day-view__head ${isToday ? 'is-today' : ''}`}>
        <div>
          <span className="cal-day-view__weekday">{WEEKDAYS_SHORT[(cursor.getDay() + 6) % 7]}</span>
          <strong className="cal-day-view__num">{cursor.getDate()}</strong>
          <span className="cal-day-view__month">
            {MONTHS_GENITIVE[cursor.getMonth()]} {cursor.getFullYear()}
          </span>
        </div>
        {isToday && <span className="badge badge--status badge--status-done">Сегодня</span>}
      </div>

      <div className="cal-day-view__cols">
        <section className="cal-day-view__col">
          <h3 className="cal-day-view__title">
            <Icon name="check-square" size={15} /> Задачи ({ev.dayTasks.length})
          </h3>
          {!layers.tasks && <p className="hint">Слой выключен</p>}
          {layers.tasks && ev.dayTasks.length === 0 && <p className="hint">На этот день задач нет</p>}
          {layers.tasks &&
            ev.dayTasks.map((t) => (
              <div key={t.id} className={`cal-task ${t.priority === 'critical' ? 'is-critical' : ''}`}>
                <div className="cal-task__top">
                  <span className="tcard__key">{t.key}</span>
                  <StatusBadge status={t.status} size="sm" />
                </div>
                <span className="cal-task__title">{t.title}</span>
              </div>
            ))}
        </section>

        <section className="cal-day-view__col">
          <h3 className="cal-day-view__title">
            <Icon name="homePin" size={15} /> Бронирования жилья ({ev.stays.length})
          </h3>
          {!layers.stays && <p className="hint">Слой выключен</p>}
          {layers.stays && ev.stays.length === 0 && <p className="hint">Броней на этот день нет</p>}
          {layers.stays &&
            ev.stays.map((s) => (
              <div key={s.id} className="cal-stay">
                <strong>{routeName(s, getRoute)}</strong>
                <span className="hint">{formatDateRange(s.startDate, s.endDate)}</span>
                <span className="hint">
                  {(s.participantIds || []).length}{' '}
                  {plural((s.participantIds || []).length, 'место', 'места', 'мест')}
                </span>
              </div>
            ))}
        </section>

        <section className="cal-day-view__col">
          <h3 className="cal-day-view__title">
            <Icon name="bus" size={15} /> Трансферы ({ev.transfers.length})
          </h3>
          {!layers.transfers && <p className="hint">Слой выключен</p>}
          {layers.transfers && ev.transfers.length === 0 && <p className="hint">Трансферов нет</p>}
          {layers.transfers &&
            ev.transfers.map((t) => (
              <div key={t.id} className="cal-transfer">
                <strong>{t.title}</strong>
                {!t.synthetic && <span className="hint">Срок: {formatDate(t.deadline)}</span>}
              </div>
            ))}
        </section>
      </div>
    </div>
  )
}
