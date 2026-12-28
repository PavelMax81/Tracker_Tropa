import { useState } from 'react'
import Modal from './Modal'
import Icon from './Icon'
import { useStore } from '../store/StoreContext'
import { TASK_TYPES, PRIORITIES, TASK_STATUSES } from '../utils/constants'

const EMPTY = {
  title: '',
  description: '',
  tripId: '',
  assigneeId: '',
  type: 'logistics',
  priority: 'medium',
  status: 'backlog',
  deadline: '',
  tags: '',
}

// Модальное окно создания и редактирования задачи
export default function TaskFormModal({ open, task, defaultTripId, onClose }) {
  const { users, trips, routes, createTask, updateTask } = useStore()
  const [form, setForm] = useState(() => toForm(task, defaultTripId))
  const [error, setError] = useState('')

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  if (!open) return null

  const submit = (e) => {
    e.preventDefault()
    if (!form.title.trim()) {
      setError('Укажите название задачи')
      return
    }
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      tripId: form.tripId || null,
      assigneeId: form.assigneeId || null,
      type: form.type,
      priority: form.priority,
      status: form.status,
      deadline: form.deadline || '',
      tags: form.tags
        .split(',')
        .map((t) => t.trim().replace(/^#/, ''))
        .filter(Boolean),
    }
    if (task) updateTask(task.id, payload)
    else createTask(payload)
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title={task ? `Задача ${task.key}` : 'Новая задача'}>
      <form className="form" onSubmit={submit}>
        <label className="form__row">
          <span className="form__label">Название *</span>
          <input
            className="input"
            value={form.title}
            onChange={(e) => { set('title', e.target.value); setError('') }}
            placeholder="Например: подтвердить трансфер из аэропорта"
            autoFocus
          />
        </label>

        <label className="form__row">
          <span className="form__label">Описание</span>
          <textarea
            className="input textarea"
            rows={3}
            value={form.description}
            onChange={(e) => set('description', e.target.value)}
            placeholder="Детали, договорённости, ссылки…"
          />
        </label>

        <div className="form__row form__row--2">
          <label className="form__field">
            <span className="form__label">Заезд</span>
            <select className="input" value={form.tripId} onChange={(e) => set('tripId', e.target.value)}>
              <option value="">— Не привязана —</option>
              {trips.map((t) => {
                const r = routes.find((x) => x.id === t.routeId)
                return (
                  <option key={t.id} value={t.id}>
                    {r ? r.name : 'Маршрут'} · {t.startDate}
                  </option>
                )
              })}
            </select>
          </label>
          <label className="form__field">
            <span className="form__label">Ответственный</span>
            <select className="input" value={form.assigneeId} onChange={(e) => set('assigneeId', e.target.value)}>
              <option value="">— Не назначен —</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.firstName} {u.lastName}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="form__row form__row--3">
          <label className="form__field">
            <span className="form__label">Тип</span>
            <select className="input" value={form.type} onChange={(e) => set('type', e.target.value)}>
              {TASK_TYPES.map((t) => (
                <option key={t.id} value={t.id}>{t.label}</option>
              ))}
            </select>
          </label>
          <label className="form__field">
            <span className="form__label">Приоритет</span>
            <select className="input" value={form.priority} onChange={(e) => set('priority', e.target.value)}>
              {PRIORITIES.map((p) => (
                <option key={p.id} value={p.id}>{p.label}</option>
              ))}
            </select>
          </label>
          <label className="form__field">
            <span className="form__label">Статус</span>
            <select className="input" value={form.status} onChange={(e) => set('status', e.target.value)}>
              {TASK_STATUSES.map((s) => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="form__row form__row--2">
          <label className="form__field">
            <span className="form__label">Срок выполнения</span>
            <input
              className="input"
              type="date"
              value={form.deadline}
              onChange={(e) => set('deadline', e.target.value)}
            />
          </label>
          <label className="form__field">
            <span className="form__label">Теги (через запятую)</span>
            <input
              className="input"
              value={form.tags}
              onChange={(e) => set('tags', e.target.value)}
              placeholder="безопасность, закупка"
            />
          </label>
        </div>

        {error && (
          <div className="form__error" role="alert">
            <Icon name="alert-triangle" size={15} /> {error}
          </div>
        )}

        <div className="form__actions">
          <button type="button" className="btn btn--ghost" onClick={onClose}>Отмена</button>
          <button type="submit" className="btn btn--primary">
            <Icon name="check" size={16} /> {task ? 'Сохранить' : 'Создать задачу'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function toForm(task, defaultTripId) {
  if (!task) {
    return { ...EMPTY, tripId: defaultTripId || '' }
  }
  return {
    title: task.title,
    description: task.description || '',
    tripId: task.tripId || '',
    assigneeId: task.assigneeId || '',
    type: task.type,
    priority: task.priority,
    status: task.status,
    deadline: task.deadline || '',
    tags: (task.tags || []).join(', '),
  }
}
