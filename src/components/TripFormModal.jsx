import { useState } from 'react'
import Modal from './Modal'
import Icon from './Icon'
import { useStore } from '../store/StoreContext'
import { TRIP_STATUSES, tripStatusLabel } from '../utils/constants'
import { fullName } from '../utils/helpers'
import { formatDate, formatDateRange } from '../utils/dates'

// Модальное окно создания и редактирования заезда.
// У заезда нет собственного названия — показываем маршрут и даты.
export default function TripFormModal({ open, trip, defaultRouteId, onClose }) {
  const { routes, users, createTrip, updateTrip } = useStore()
  const [form, setForm] = useState(() => toForm(trip, defaultRouteId))
  const [error, setError] = useState('')

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  const toggleGuide = (id) => {
    setForm((f) => ({
      ...f,
      guideIds: f.guideIds.includes(id)
        ? f.guideIds.filter((g) => g !== id)
        : [...f.guideIds, id],
    }))
  }

  if (!open) return null

  const submit = (e) => {
    e.preventDefault()
    if (!form.routeId) {
      setError('Выберите маршрут')
      return
    }
    if (!form.startDate || !form.endDate) {
      setError('Укажите даты заезда')
      return
    }
    if (form.endDate < form.startDate) {
      setError('Дата окончания не может быть раньше даты начала')
      return
    }
    const payload = {
      routeId: form.routeId,
      startDate: form.startDate,
      endDate: form.endDate,
      guideIds: form.guideIds,
      status: form.status,
      notes: form.notes,
    }
    if (trip) updateTrip(trip.id, payload)
    else createTrip(payload)
    onClose()
  }

  const route = routes.find((r) => r.id === form.routeId)

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={trip ? `Заезд: ${formatDateRange(trip.startDate, trip.endDate)}` : 'Новый заезд'}
    >
      <form className="form" onSubmit={submit}>
        <label className="form__row">
          <span className="form__label">Маршрут *</span>
          <select className="input" value={form.routeId} onChange={(e) => { set('routeId', e.target.value); setError('') }}>
            <option value="">— Выберите маршрут —</option>
            {routes.map((r) => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>
        </label>

        {route && (
          <div className="form__hint-row">
            <Icon name="route" size={14} />
            {route.region} · {route.days} {route.days === 1 ? 'день' : 'дней'} · сложность: {route.difficulty}
          </div>
        )}

        <div className="form__row form__row--2">
          <label className="form__field">
            <span className="form__label">Начало *</span>
            <input
              className="input"
              type="date"
              value={form.startDate}
              onChange={(e) => { set('startDate', e.target.value); setError('') }}
            />
          </label>
          <label className="form__field">
            <span className="form__label">Окончание *</span>
            <input
              className="input"
              type="date"
              value={form.endDate}
              onChange={(e) => { set('endDate', e.target.value); setError('') }}
            />
          </label>
        </div>

        <label className="form__row">
          <span className="form__label">Статус заезда</span>
          <select className="input" value={form.status} onChange={(e) => set('status', e.target.value)}>
            {TRIP_STATUSES.filter((s) => s.id !== 'archived').map((s) => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </select>
        </label>

        <div className="form__row">
          <span className="form__label">Гиды и сотрудники на маршруте</span>
          <div className="chip-picker">
            {users
              .filter((u) => u.role === 'guide' || u.role === 'coordinator')
              .map((u) => {
                const active = form.guideIds.includes(u.id)
                return (
                  <button
                    key={u.id}
                    type="button"
                    className={`chip ${active ? 'is-active' : ''}`}
                    aria-pressed={active}
                    onClick={() => toggleGuide(u.id)}
                  >
                    {active && <Icon name="check" size={13} />}
                    {fullName(u)}
                  </button>
                )
              })}
          </div>
        </div>

        <label className="form__row">
          <span className="form__label">Заметки координатора</span>
          <textarea
            className="input textarea"
            rows={2}
            value={form.notes}
            onChange={(e) => set('notes', e.target.value)}
            placeholder="Особые условия, погода, договорённости…"
          />
        </label>

        {error && (
          <div className="form__error" role="alert">
            <Icon name="alert-triangle" size={15} /> {error}
          </div>
        )}

        <div className="form__actions">
          <button type="button" className="btn btn--ghost" onClick={onClose}>Отмена</button>
          <button type="submit" className="btn btn--primary">
            <Icon name="check" size={16} /> {trip ? 'Сохранить' : 'Создать заезд'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function toForm(trip, defaultRouteId) {
  if (!trip) {
    const start = new Date()
    const end = new Date()
    end.setDate(end.getDate() + 5)
    const iso = (d) => d.toISOString().slice(0, 10)
    return {
      routeId: defaultRouteId || '',
      startDate: iso(start),
      endDate: iso(end),
      guideIds: [],
      status: 'planning',
      notes: '',
    }
  }
  return {
    routeId: trip.routeId,
    startDate: trip.startDate,
    endDate: trip.endDate,
    guideIds: trip.guideIds || [],
    status: trip.status,
    notes: trip.notes || '',
  }
}
