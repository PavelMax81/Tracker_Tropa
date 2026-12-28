import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../store/StoreContext'
import Icon from '../components/Icon'
import Avatar from '../components/Avatar'
import RoutePhoto, { LocationChip } from '../components/RoutePhoto'
import EmptyState from '../components/EmptyState'
import TripFormModal from '../components/TripFormModal'
import TaskFormModal from '../components/TaskFormModal'
import { StatusBadge, PriorityBadge, TripStatusBadge } from '../components/Badges'
import { TRIP_STATUSES, locationTypeLabel } from '../utils/constants'
import { formatDate, formatDateRange, deadlineHint, daysUntil } from '../utils/dates'
import { fullName, plural } from '../utils/helpers'
import {
  canViewTrip,
  canManageTrips,
  canManagePayments,
  canCreateTask,
  canChangeStatus,
  isTripMember,
} from '../utils/permissions'

// «Один заезд — один взгляд»: всё о заезде на одной странице,
// включая мобильный сценарий гида.
export default function TripPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const {
    trips,
    getRoute,
    tasks,
    checklists,
    participants,
    getUser,
    readiness,
    currentUser,
    updateTrip,
    addParticipant,
    updateParticipant,
    removeParticipant,
    toggleChecklistItem,
    addChecklistItem,
    addChecklist,
    moveTask,
    askConfirm,
  } = useStore()

  const trip = trips.find((t) => t.id === id)
  const route = trip ? getRoute(trip.routeId) : null

  // Права на этом заезде
  const allowedView = trip ? canViewTrip(currentUser, trip) : false
  const isManager = canManageTrips(currentUser)
  const isMember = trip ? isTripMember(currentUser, trip) : false
  const allowedEditTrip = isManager
  const allowedField = isManager || isMember // полевой отчёт и сценарий
  const allowedChecklist = isManager || isMember
  const allowedParticipants = isManager
  const allowedPayments = canManagePayments(currentUser)
  const allowedCreateTask = canCreateTask(currentUser) && allowedView

  const [editOpen, setEditOpen] = useState(false)
  const [taskOpen, setTaskOpen] = useState(false)
  const [newParticipant, setNewParticipant] = useState({ name: '', phone: '' })
  const [newItem, setNewItem] = useState({ checklistId: '', text: '' })

  // Сценарий гида хранится на заезде; при первом открытии строим из локаций
  useEffect(() => {
    if (!trip || !route || trip.scenario || !allowedField) return
    const scenario = route.locations.map((l) => ({
      id: `s_${l.id}`,
      text: `День ${l.day}: ${l.name} — ${locationTypeLabel(l.type)}`,
      done: false,
    }))
    updateTrip(trip.id, { scenario })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trip?.id, route?.id, allowedField])

  if (!trip || !route) {
    return (
      <div className="page">
        <EmptyState
          icon="tent"
          title="Заезд не найден"
          hint="Возможно, он был удалён"
          action={
            <Link className="btn btn--soft" to="/trips">
              <Icon name="arrow-left" size={16} /> К списку заездов
            </Link>
          }
        />
      </div>
    )
  }

  // Гид открывает только свои заезды
  if (!allowedView) {
    return (
      <div className="page">
        <EmptyState
          icon="lock"
          title="Нет доступа к заезду"
          hint="Гид видит только свои заезды. Обратитесь к координатору."
          action={
            <Link className="btn btn--soft" to="/trips">
              <Icon name="arrow-left" size={16} /> К списку заездов
            </Link>
          }
        />
      </div>
    )
  }

  const percent = readiness(trip.id)
  const tripTasks = tasks
    .filter((t) => t.tripId === trip.id)
    .sort((a, b) => (a.deadline || '9999') < (b.deadline || '9999') ? -1 : 1)
  const openTasks = tripTasks.filter((t) => t.status !== 'done' && t.status !== 'archive')
  const tripChecklists = checklists.filter((c) => c.tripId === trip.id)
  const tripParticipants = participants.filter((p) => p.tripId === trip.id)
  const guides = (trip.guideIds || []).map(getUser).filter(Boolean)
  const scenario = trip.scenario || []
  const days = daysUntil(trip.startDate)

  const addParticipantSubmit = (e) => {
    e.preventDefault()
    if (!newParticipant.name.trim()) return
    addParticipant({ ...newParticipant, tripId: trip.id, paid: false })
    setNewParticipant({ name: '', phone: '' })
  }

  const addNewItem = (e) => {
    e.preventDefault()
    if (!newItem.checklistId || !newItem.text.trim()) return
    addChecklistItem(newItem.checklistId, newItem.text)
    setNewItem({ checklistId: newItem.checklistId, text: '' })
  }

  const toggleScenario = (itemId) => {
    updateTrip(trip.id, {
      scenario: scenario.map((s) => (s.id === itemId ? { ...s, done: !s.done } : s)),
    })
  }

  // ── Полевой отчёт гида (ТЗ 3.4): один тап «группа прибыла» + фото ──
  const fileRef = useRef(null)
  const fieldPhotos = trip.fieldPhotos || []
  const arrivedAt = trip.arrivedAt || null

  const markArrived = () => {
    updateTrip(trip.id, { arrivedAt: new Date().toISOString() })
  }

  const resetArrived = () => {
    updateTrip(trip.id, { arrivedAt: null })
  }

  const onPhotosSelected = async (e) => {
    const files = Array.from(e.target.files || [])
    e.target.value = ''
    if (!files.length) return
    const read = (file) =>
      new Promise((resolve) => {
        const reader = new FileReader()
        reader.onload = () => resolve({ name: file.name, src: reader.result })
        reader.readAsDataURL(file)
      })
    const loaded = await Promise.all(files.map(read))
    const now = new Date().toISOString()
    const newPhotos = loaded.map((p, i) => ({ id: `ph_${Date.now()}_${i}`, at: now, ...p }))
    updateTrip(trip.id, { fieldPhotos: [...fieldPhotos, ...newPhotos] })
  }

  const removePhoto = (photoId) => {
    updateTrip(trip.id, { fieldPhotos: fieldPhotos.filter((p) => p.id !== photoId) })
  }

  const fmtTime = (iso) =>
    iso ? new Date(iso).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }) : ''

  const deleteTrip = async () => {
    const ok = await askConfirm({
      title: 'Удалить заезд?',
      message: 'Задачи и чек-листы заезда останутся, но связь с заездом будет потеряна.',
      confirmText: 'Удалить',
    })
    if (ok) {
      updateTrip(trip.id, { status: 'archived' })
      navigate('/trips')
    }
  }

  return (
    <div className="page page--trip">
      <div className="trip-hero">
        <RoutePhoto route={route} className="trip-hero__photo" />
        <div className="trip-hero__body">
          <Link className="link-btn" to="/trips">
            <Icon name="arrow-left" size={14} /> Все заезды
          </Link>
          <h1 className="trip-hero__title">{route.name}</h1>
          <div className="trip-hero__meta">
            <TripStatusBadge status={trip.status} />
            <span className="trip-hero__dates">
              <Icon name="calendar" size={15} /> {formatDateRange(trip.startDate, trip.endDate)}
            </span>
            <span><Icon name="map" size={15} /> {route.region}</span>
            <span><Icon name="mountain" size={15} /> Сложность: {route.difficulty}</span>
            <span>
              <Icon name="users" size={15} /> {tripParticipants.length}{' '}
              {plural(tripParticipants.length, 'участник', 'участника', 'участников')}
            </span>
          </div>

          <div className="trip-hero__actions">
            <div className="readiness readiness--hero">
              <div className="readiness__head">
                <span>Готовность заезда</span>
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

            <label className="trip-hero__status">
              <span className="hint">Статус</span>
              <select
                className="input input--sm"
                value={trip.status}
                disabled={!isManager}
                title={isManager ? undefined : 'Статус заезда меняет координатор'}
                onChange={(e) => updateTrip(trip.id, { status: e.target.value })}
              >
                {TRIP_STATUSES.map((s) => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </select>
            </label>

            {allowedEditTrip && (
              <button type="button" className="btn btn--soft" onClick={() => setEditOpen(true)}>
                <Icon name="pencil" size={15} /> Редактировать
              </button>
            )}
            {allowedEditTrip && (
              <button type="button" className="btn btn--danger-ghost" onClick={deleteTrip}>
                <Icon name="archive" size={15} /> В архив
              </button>
            )}
          </div>

          <div className="trip-hero__start">
            {days > 0
              ? `До старта ${days} ${plural(days, 'день', 'дня', 'дней')}`
              : days === 0
                ? 'Старт сегодня'
                : trip.endDate >= new Date().toISOString().slice(0, 10)
                  ? 'Заезд идёт'
                  : 'Заезд завершён'}
            {trip.rating && <span className="trip-hero__rating"><Icon name="star" size={14} /> {trip.rating}</span>}
          </div>
        </div>
      </div>

      <div className="trip-grid">
        {/* Задачи заезда */}
        <section className="panel trip-panel trip-panel--tasks">
          <div className="panel__header">
            <h2 className="panel__title">
              <Icon name="check-square" size={17} /> Задачи заезда
              <span className="panel__count">{openTasks.length} открытых</span>
            </h2>
            {allowedCreateTask && (
              <button type="button" className="btn btn--soft btn--sm" onClick={() => setTaskOpen(true)}>
                <Icon name="plus" size={15} /> Задача
              </button>
            )}
          </div>
          {tripTasks.length === 0 ? (
            <EmptyState icon="check-square" title="Задач пока нет" hint="Добавьте первую задачу заезда" />
          ) : (
            <ul className="task-list">
              {tripTasks.map((t) => {
                const over = t.deadline && daysUntil(t.deadline) < 0 && t.status !== 'done' && t.status !== 'archive'
                return (
                  <li key={t.id} className="task-row">
                    <button type="button" className="task-row__main" onClick={() => navigate('/board')}>
                      <span className="tcard__key">{t.key}</span>
                      <span className={`task-row__title ${t.status === 'done' ? 'is-done' : ''}`}>{t.title}</span>
                    </button>
                    <span className="task-row__badges">
                      <PriorityBadge priority={t.priority} size="sm" />
                      <StatusBadge status={t.status} size="sm" />
                    </span>
                    <span className={`task-row__due ${over ? 'is-overdue' : ''}`}>
                      <Icon name="calendar" size={13} />
                      {t.deadline ? formatDate(t.deadline) : '—'}
                    </span>
                    <span className="task-row__assignee">
                      <Avatar user={getUser(t.assigneeId)} size={24} />
                    </span>
                    <select
                      className="input input--xs"
                      value={t.status}
                      disabled={!canChangeStatus(currentUser, t)}
                      title={canChangeStatus(currentUser, t) ? undefined : 'Статус меняет исполнитель или координатор'}
                      onChange={(e) => moveTask(t.id, e.target.value)}
                      aria-label={`Статус задачи ${t.key}`}
                    >
                      <option value="backlog">К планированию</option>
                      <option value="in_progress">В работе</option>
                      <option value="review">Согласование</option>
                      <option value="done">Готово</option>
                      <option value="archive">Архив</option>
                    </select>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        {/* Чек-листы */}
        <section className="panel trip-panel">
          <div className="panel__header">
            <h2 className="panel__title">
              <Icon name="list" size={17} /> Чек-листы заезда
            </h2>
            {allowedChecklist && (
              <button
                type="button"
                className="btn btn--soft btn--sm"
                onClick={() => addChecklist(trip.id, 'Новый список')}
              >
                <Icon name="plus" size={15} /> Список
              </button>
            )}
          </div>
          {tripChecklists.length === 0 && <EmptyState icon="list" title="Чек-листов нет" />}
          {tripChecklists.map((cl) => {
            const done = cl.items.filter((i) => i.done).length
            return (
              <div key={cl.id} className="trip-checklist">
                <div className="trip-checklist__head">
                  <strong>{cl.title}</strong>
                  <span className={`trip-checklist__count ${done === cl.items.length && cl.items.length ? 'is-success' : ''}`}>
                    {done}/{cl.items.length}
                  </span>
                </div>
                {cl.items.map((item) => (
                  <label key={item.id} className={`check-item ${allowedChecklist ? '' : 'check-item--readonly'}`}>
                    <input
                      type="checkbox"
                      checked={item.done}
                      disabled={!allowedChecklist}
                      onChange={() => toggleChecklistItem(cl.id, item.id)}
                    />
                    <span className={`check-item__text ${item.done ? 'done' : ''}`}>{item.title}</span>
                  </label>
                ))}
                {allowedChecklist && (
                  <form
                    className="trip-checklist__add"
                    onSubmit={(e) => {
                      e.preventDefault()
                      addChecklistItem(cl.id, newItem.text)
                      setNewItem({ checklistId: cl.id, text: '' })
                    }}
                  >
                    <input
                      className="input input--sm"
                      placeholder="Добавить пункт…"
                      value={newItem.checklistId === cl.id ? newItem.text : ''}
                      onChange={(e) => setNewItem({ checklistId: cl.id, text: e.target.value })}
                    />
                    <button type="submit" className="btn btn--soft btn--sm" aria-label="Добавить пункт">
                      <Icon name="plus" size={14} />
                    </button>
                  </form>
                )}
              </div>
            )
          })}
        </section>

        {/* Мобильный сценарий гида */}
        <section className="panel trip-panel trip-panel--scenario">
          <div className="panel__header">
            <h2 className="panel__title">
              <Icon name="smartphone" size={17} /> Сценарий гида
              <span className="panel__count">офлайн-чек на маршруте</span>
            </h2>
          </div>
          <p className="hint">
            Пошаговый план дня для гида: работает офлайн, отмечайте шаги по мере прохождения маршрута.
          </p>
          <ul className="scenario">
            {scenario.map((s, i) => (
              <li key={s.id}>
                <label className={`check-item ${allowedField ? '' : 'check-item--readonly'}`}>
                  <input
                    type="checkbox"
                    checked={s.done}
                    disabled={!allowedField}
                    onChange={() => toggleScenario(s.id)}
                  />
                  <span className={`check-item__text ${s.done ? 'done' : ''}`}>
                    <span className="scenario__num">{i + 1}</span> {s.text}
                  </span>
                </label>
              </li>
            ))}
            {scenario.length === 0 && <li className="hint">Маршрут не содержит локаций</li>}
          </ul>
          {!allowedField && (
            <p className="hint">Отмечать шаги сценария может гид заезда или координатор.</p>
          )}
        </section>

        {/* Полевой отчёт гида: один тап «группа прибыла» + загрузка фото (ТЗ 3.4) */}
        {allowedField && (
        <section className="panel trip-panel trip-panel--field">
          <div className="panel__header">
            <h2 className="panel__title">
              <Icon name="camera" size={17} /> Полевой отчёт
              <span className="panel__count">одним тапом в поле</span>
            </h2>
          </div>

          <div className="field-actions">
            <button
              type="button"
              className={`btn field-arrive ${arrivedAt ? 'field-arrive--done' : 'btn--primary'}`}
              onClick={markArrived}
              disabled={Boolean(arrivedAt)}
            >
              <Icon name="check-circle" size={18} />
              {arrivedAt
                ? `Группа прибыла · ${fmtTime(arrivedAt)}`
                : 'Группа прибыла на точку'}
            </button>

            {arrivedAt && (
              <button type="button" className="btn btn--ghost btn--sm" onClick={resetArrived}>
                Сбросить отметку
              </button>
            )}

            <button type="button" className="btn btn--soft" onClick={() => fileRef.current && fileRef.current.click()}>
              <Icon name="camera" size={18} /> Загрузить фото
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={onPhotosSelected}
              aria-label="Загрузить фото с маршрута"
            />
          </div>

          {arrivedAt && (
            <p className="hint field-hint">
              <Icon name="info" size={14} /> Отметка сохранена на заезде и видна координаторам.
            </p>
          )}

          {fieldPhotos.length > 0 && (
            <div className="field-photos">
              {fieldPhotos.map((p) => (
                <figure key={p.id} className="field-photo">
                  <img src={p.src} alt={`Фото с маршрута: ${p.name}`} />
                  <figcaption className="field-photo__cap">{fmtTime(p.at)}</figcaption>
                  <button
                    type="button"
                    className="field-photo__del"
                    aria-label={`Удалить фото ${p.name}`}
                    onClick={() => removePhoto(p.id)}
                  >
                    <Icon name="x" size={12} />
                  </button>
                </figure>
              ))}
            </div>
          )}
        </section>
        )}

        {/* Участники */}
        <section className="panel trip-panel">
          <div className="panel__header">
            <h2 className="panel__title">
              <Icon name="users" size={17} /> Участники
              <span className="panel__count">
                {tripParticipants.filter((p) => p.paid).length}/{tripParticipants.length} оплатили
              </span>
            </h2>
          </div>
          <ul className="people-list">
            {tripParticipants.map((p) => (
              <li key={p.id} className="people-item">
                <span className="people-item__name">{p.name}</span>
                <a className="people-item__phone" href={`tel:${p.phone.replace(/[^+\d]/g, '')}`}>
                  <Icon name="phone" size={13} /> {p.phone}
                </a>
                <button
                  type="button"
                  className={`badge badge--priority ${p.paid ? 'badge--priority-low' : 'badge--priority-critical'}`}
                  disabled={!allowedPayments}
                  onClick={() => allowedPayments && updateParticipant(p.id, { paid: !p.paid })}
                  title={allowedPayments ? 'Изменить статус оплаты' : 'Статус оплаты меняет бухгалтер или координатор'}
                >
                  {p.paid ? 'Оплачено' : 'Не оплачено'}
                </button>
                {allowedParticipants && (
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={`Убрать ${p.name}`}
                    onClick={async () => {
                      const ok = await askConfirm({
                        title: 'Убрать участника?',
                        message: `${p.name} будет удалён из заезда.`,
                      })
                      if (ok) removeParticipant(p.id)
                    }}
                  >
                    <Icon name="x" size={15} />
                  </button>
                )}
              </li>
            ))}
            {tripParticipants.length === 0 && <li className="hint">Участники не добавлены</li>}
          </ul>

          {allowedParticipants && (
            <form className="people-add" onSubmit={addParticipantSubmit}>
              <input
                className="input input--sm"
                placeholder="ФИО участника"
                value={newParticipant.name}
                onChange={(e) => setNewParticipant((p) => ({ ...p, name: e.target.value }))}
              />
              <input
                className="input input--sm"
                placeholder="+7 900 000-00-00"
                value={newParticipant.phone}
                onChange={(e) => setNewParticipant((p) => ({ ...p, phone: e.target.value }))}
              />
              <button type="submit" className="btn btn--soft btn--sm">
                <Icon name="user-plus" size={15} /> Добавить
              </button>
            </form>
          )}
        </section>

        {/* Гиды и сотрудники */}
        <section className="panel trip-panel">
          <div className="panel__header">
            <h2 className="panel__title">
              <Icon name="users" size={17} /> Гиды и сотрудники
            </h2>
          </div>
          <div className="trip-guides">
            {guides.map((g) => (
              <div key={g.id} className="trip-guide">
                <Avatar user={g} size={34} />
                <div>
                  <strong>{fullName(g)}</strong>
                  <span className="hint">{g.position} · {g.email}</span>
                </div>
              </div>
            ))}
            {guides.length === 0 && <span className="hint">Гиды не назначены — откройте редактирование заезда</span>}
          </div>

          <div className="panel__header" style={{ marginTop: 16 }}>
            <h2 className="panel__title">
              <Icon name="map" size={17} /> Точки маршрута
            </h2>
          </div>
          <div className="trip-locations">
            {route.locations.map((l) => (
              <LocationChip key={l.id} type={l.type} label={`д. ${l.day} · ${l.name}`} />
            ))}
          </div>
        </section>

        {/* Заметки */}
        <section className="panel trip-panel trip-panel--notes">
          <div className="panel__header">
            <h2 className="panel__title">
              <Icon name="edit" size={17} /> Заметки координатора
            </h2>
          </div>
          <textarea
            className="input textarea"
            rows={5}
            value={trip.notes || ''}
            readOnly={!isManager}
            placeholder={isManager ? 'Ход заезда, погода, договорённости…' : 'Заметки редактирует координатор'}
            onChange={(e) => isManager && updateTrip(trip.id, { notes: e.target.value })}
          />
          {!isManager && (
            <p className="hint">Заметки координатора доступны только для просмотра.</p>
          )}
          <p className="hint">Сохраняется автоматически. Задачи за сроками:</p>
          <ul className="deadline-list deadline-list--compact">
            {openTasks.slice(0, 4).map((t) => (
              <li key={t.id}>
                <div className={`deadline-item ${t.deadline && daysUntil(t.deadline) < 0 ? 'is-overdue' : ''}`}>
                  <span className="deadline-item__date">
                    <strong>{t.deadline ? formatDate(t.deadline).slice(0, 5) : '—'}</strong>
                    <small>{t.deadline ? deadlineHint(t.deadline, t.status) : 'без срока'}</small>
                  </span>
                  <span className="deadline-item__body">
                    <span className="deadline-item__key">{t.key}</span>
                    <span className="deadline-item__title">{t.title}</span>
                  </span>
                </div>
              </li>
            ))}
            {openTasks.length === 0 && <li className="hint">Открытых задач нет</li>}
          </ul>
        </section>
      </div>

      {editOpen && <TripFormModal open trip={trip} onClose={() => setEditOpen(false)} />}
      {taskOpen && <TaskFormModal open defaultTripId={trip.id} onClose={() => setTaskOpen(false)} />}
    </div>
  )
}
