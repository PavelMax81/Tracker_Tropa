import { useState } from 'react'
import { useStore } from '../store/StoreContext'
import Icon from './Icon'
import Avatar from './Avatar'
import { StatusBadge, PriorityBadge, TypeBadge } from './Badges'
import { formatDate, formatDateTime, deadlineHint } from '../utils/dates'
import { fullName } from '../utils/helpers'
import { TASK_STATUSES } from '../utils/constants'
import {
  canEditTask,
  canChangeStatus,
  canWorkOnTask,
  canArchiveTask,
  canDeleteTaskPermanently,
} from '../utils/permissions'

// Боковая панель задачи: описание, чек-лист, вложения и обсуждение.
export default function TaskQuickView({ task, onClose, onEdit }) {
  const {
    users,
    getUser,
    getTrip,
    getRoute,
    currentUser,
    updateTask,
    addComment,
    deleteTask,
    toggleTaskChecklistItem,
    addTaskChecklistItem,
  } = useStore()
  const [tab, setTab] = useState('checklist')
  const [comment, setComment] = useState('')

  if (!task) return null

  const trip = task.tripId ? getTrip(task.tripId) : null
  const route = trip ? getRoute(trip.routeId) : null

  // Права текущего сотрудника на эту задачу
  const allowedEdit = canEditTask(currentUser, task)
  const allowedStatus = canChangeStatus(currentUser, task)
  const allowedWork = canWorkOnTask(currentUser, task, trip)
  const allowedArchive = canArchiveTask(currentUser, task)
  const allowedDelete = canDeleteTaskPermanently(currentUser)
  const assignee = getUser(task.assigneeId)
  const reporter = getUser(task.reporterId)
  const checklist = task.checklist || []
  const doneCount = checklist.filter((i) => i.done).length
  const attachments = task.attachments || []
  const overdue =
    task.deadline && task.status !== 'done' && task.status !== 'archive'
      ? deadlineHint(task.deadline, task.status)
      : null

  const submitComment = (e) => {
    e.preventDefault()
    const text = comment.trim()
    if (!text) return
    addComment(task.id, text)
    setComment('')
  }

  const submitChecklist = (e) => {
    e.preventDefault()
    // elements.item — это метод коллекции, а не поле с name="item",
    // поэтому берём поле через namedItem (иначе title === undefined и .trim() падает)
    const input = e.target.elements.namedItem('item')
    if (!input) return
    addTaskChecklistItem(task.id, input.value)
    input.value = ''
  }

  return (
    <aside className="qv" role="dialog" aria-label={`Карточка задачи ${task.key}`}>
      <div className="qv__head">
        <div className="qv__head-main">
          <span className="qv__key">{task.key}</span>
          <span className="qv__trip" title={route ? route.name : 'Без заезда'}>
            <Icon name="bus" size={14} />
            {route ? route.name : 'Без заезда'}
          </span>
        </div>
        <div className="qv__head-actions">
          {allowedEdit && (
            <button type="button" className="btn btn--soft btn--sm" onClick={() => onEdit && onEdit(task)}>
              <Icon name="pencil" size={15} /> Изменить
            </button>
          )}
          <button type="button" className="icon-btn" aria-label="Закрыть панель" onClick={onClose}>
            <Icon name="x" size={18} />
          </button>
        </div>
      </div>

      <div className="qv__body">
        <h3 className="qv__title">{task.title}</h3>

        <div className="qv__badges">
          <StatusBadge status={task.status} />
          <PriorityBadge priority={task.priority} />
          <TypeBadge type={task.type} />
        </div>

        <div className="qv__grid">
          <label className="qv__field">
            <span className="qv__label">Статус</span>
            <select
              className="input input--sm"
              value={task.status}
              disabled={!allowedStatus}
              title={allowedStatus ? undefined : 'Статус меняет исполнитель или координатор'}
              onChange={(e) => updateTask(task.id, { status: e.target.value })}
            >
              {TASK_STATUSES.map((s) => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>
          </label>
          <label className="qv__field">
            <span className="qv__label">Ответственный</span>
            <select
              className="input input--sm"
              value={task.assigneeId || ''}
              disabled={!allowedEdit}
              title={allowedEdit ? undefined : 'Ответственного назначает координатор'}
              onChange={(e) => updateTask(task.id, { assigneeId: e.target.value || null })}
            >
              <option value="">Не назначен</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>{fullName(u)}</option>
              ))}
            </select>
          </label>
          <div className="qv__field">
            <span className="qv__label">Срок</span>
            <span className="qv__value">
              <Icon name="calendar" size={14} />
              {task.deadline ? formatDate(task.deadline) : '—'}
            </span>
            {overdue && <span className="qv__hint">{overdue}</span>}
          </div>
          <div className="qv__field">
            <span className="qv__label">Автор</span>
            <span className="qv__value">
              {reporter ? (
                <>
                  <Avatar user={reporter} size={20} /> {fullName(reporter)}
                </>
              ) : (
                '—'
              )}
            </span>
          </div>
        </div>

        {task.description && (
          <div className="qv__section">
            <div className="qv__section-title">Описание</div>
            <p className="qv__desc">{task.description}</p>
          </div>
        )}

        {task.tags?.length > 0 && (
          <div className="qv__tags">
            {task.tags.map((tag) => (
              <span key={tag} className="tag">#{tag}</span>
            ))}
          </div>
        )}

        {attachments.length > 0 && (
          <div className="qv__section">
            <div className="qv__section-title">
              <Icon name="paperclip" size={14} /> Вложения ({attachments.length})
            </div>
            <ul className="qv__files">
              {attachments.map((a, i) => (
                <li key={a.id || `${a.name}_${i}`} className="qv__file">
                  <Icon name={a.type === 'link' ? 'link' : 'file-text'} size={14} />
                  {a.type === 'link' && a.url ? (
                    <a href={a.url} target="_blank" rel="noreferrer">{a.name}</a>
                  ) : (
                    <span className="qv__file-name">{a.name}</span>
                  )}
                  {a.size ? <small>{formatFileSize(a.size)}</small> : null}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="qv__tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'checklist'}
            className={`qv__tab ${tab === 'checklist' ? 'active' : ''}`}
            onClick={() => setTab('checklist')}
          >
            <Icon name="check" size={15} /> Чек-лист {checklist.length > 0 ? `${doneCount}/${checklist.length}` : ''}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'comments'}
            className={`qv__tab ${tab === 'comments' ? 'active' : ''}`}
            onClick={() => setTab('comments')}
          >
            <Icon name="message-square" size={15} /> Обсуждение {(task.comments || []).length}
          </button>
        </div>

        {tab === 'checklist' && (
          <div className="qv__checklist">
            {checklist.length === 0 && (
              <div className="hint">
                {allowedWork ? 'Чек-лист пуст — добавьте первый пункт.' : 'Чек-лист пуст.'}
              </div>
            )}
            {checklist.map((item) => (
              <label key={item.id} className={`check-item ${allowedWork ? '' : 'check-item--readonly'}`}>
                <input
                  type="checkbox"
                  checked={item.done}
                  disabled={!allowedWork}
                  onChange={() => toggleTaskChecklistItem(task.id, item.id)}
                />
                <span className={`check-item__text ${item.done ? 'done' : ''}`}>{item.title}</span>
              </label>
            ))}
            {allowedWork && (
              <form className="qv__add-item" onSubmit={submitChecklist}>
                <input name="item" className="input" placeholder="Новый пункт чек-листа" />
                <button type="submit" className="btn btn--soft btn--sm">
                  <Icon name="plus" size={15} /> Добавить
                </button>
              </form>
            )}
          </div>
        )}

        {tab === 'comments' && (
          <div className="qv__comments">
            {(task.comments || []).length === 0 && <div className="hint">Комментариев пока нет.</div>}
            {(task.comments || []).map((c) => (
              <div key={c.id} className="comment">
                <Avatar user={getUser(c.authorId)} size={26} />
                <div className="comment__main">
                  <div className="comment__head">
                    <span className="comment__author">{fullName(getUser(c.authorId))}</span>
                    <span className="comment__time">{formatDateTime(c.createdAt)}</span>
                  </div>
                  <div className="comment__text">{c.text}</div>
                </div>
              </div>
            ))}
            <form className="qv__add-item" onSubmit={submitComment}>
              <input
                className="input"
                placeholder="Написать комментарий…"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
              <button type="submit" className="btn btn--soft btn--sm" disabled={!comment.trim()}>
                <Icon name="send" size={15} /> Отправить
              </button>
            </form>
          </div>
        )}

        {(task.history || []).length > 0 && (
          <div className="qv__section">
            <div className="qv__section-title">История изменений</div>
            <ul className="qv__history">
              {task.history.slice(0, 5).map((h) => (
                <li key={h.id}>
                  <span className="qv__history-text">{h.text}</span>
                  <span className="qv__history-meta">
                    {fullName(getUser(h.byId))} · {formatDateTime(h.at)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="qv__foot">
        <span className="hint">
          {trip ? `Заезд: ${formatDate(trip.startDate)} — ${formatDate(trip.endDate)}` : 'Задача не привязана к заезду'}
        </span>
        {allowedDelete ? (
          <button
            type="button"
            className="btn btn--danger-ghost btn--sm"
            onClick={() => {
              deleteTask(task.id)
              onClose()
            }}
          >
            <Icon name="trash" size={15} /> Удалить навсегда
          </button>
        ) : allowedArchive ? (
          <button
            type="button"
            className="btn btn--danger-ghost btn--sm"
            onClick={() => {
              updateTask(task.id, { status: 'archive' })
              onClose()
            }}
          >
            <Icon name="archive" size={15} /> В архив
          </button>
        ) : (
          <span className="hint">Архивирование доступно исполнителю или координатору</span>
        )}
      </div>
    </aside>
  )
}

// Размер файла в человекочитаемом виде (КБ/МБ)
function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} Б`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} КБ`
  return `${(bytes / (1024 * 1024)).toFixed(1)} МБ`
}
