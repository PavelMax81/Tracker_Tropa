import { useState } from 'react'
import { useStore } from '../store/StoreContext'
import { StatusBadge, PriorityBadge, TypeBadge } from './Badges'
import Icon from './Icon'
import Avatar from './Avatar'
import { formatDate } from '../utils/dates'
import { fullName } from '../utils/helpers'
import { TASK_STATUSES } from '../utils/constants'
import { canChangeStatus } from '../utils/permissions'

// Карточка задачи для доски «Доска задач», списков и боковой панели задачи.
// Поддерживает перетаскивание (HTML5 DnD) и перенос через меню «⋯».
export default function TaskCard({
  task,
  onMove,
  onOpen,
  justDropped = false,
  showTrip = true,
  className = '',
}) {
  const { getTrip, getRoute, getUser, currentUser } = useStore()
  const [menuOpen, setMenuOpen] = useState(false)

  const trip = task.tripId ? getTrip(task.tripId) : null
  const route = trip ? getRoute(trip.routeId) : null
  const assignee = getUser(task.assigneeId)
  const reporter = getUser(task.reporterId)

  // Менять статус может только админ, координатор или исполнитель задачи
  const canMove = canChangeStatus(currentUser, task)

  const checklist = task.checklist || []
  const doneCount = checklist.filter((i) => i.done).length
  const attachments = task.attachments || []

  const open = (e) => {
    if (e) e.stopPropagation()
    setMenuOpen(false)
    onOpen && onOpen(task)
  }

  const startDrag = (e) => {
    e.dataTransfer.setData('text/task-id', task.id)
    e.dataTransfer.effectAllowed = 'move'
  }

  const targets = TASK_STATUSES.filter((s) => s.id !== task.status)

  return (
    <div
      className={`tcard ${justDropped ? 'tcard--dropped' : ''} ${className}`}
      draggable={canMove}
      onDragStart={canMove ? startDrag : undefined}
      onClick={open}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter') open(e)
      }}
    >
      <div className="tcard__top">
        <span className="tcard__key">{task.key}</span>
        <div className="tcard__top-actions" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            className="tcard__menu-btn"
            aria-label={`Действия с задачей ${task.key}`}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <Icon name="more" size={16} />
          </button>
          {menuOpen && (
            <div className="tcard__menu" role="menu">
              <button type="button" className="tcard__menu-item" role="menuitem" onClick={open}>
                <Icon name="eye" size={14} /> Открыть карточку
              </button>
              {canMove && (
                <>
                  <div className="tcard__menu-sep" />
                  <div className="tcard__menu-title">Перенести в</div>
                  {targets.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      className="tcard__menu-item"
                      role="menuitem"
                      onClick={() => {
                        onMove && onMove(task.id, s.id)
                        setMenuOpen(false)
                      }}
                    >
                      <Icon name="arrow-right" size={14} /> {s.label}
                    </button>
                  ))}
                </>
              )}
              {!canMove && (
                <div className="tcard__menu-note">Менять статус может исполнитель или координатор</div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="tcard__title">{task.title}</div>

      <div className="tcard__badges">
        <StatusBadge status={task.status} size="sm" />
        <PriorityBadge priority={task.priority} size="sm" />
        <TypeBadge type={task.type} size="sm" />
      </div>

      {checklist.length > 0 && (
        <div className="tcard__checklist" title={`Чек-лист: ${doneCount} из ${checklist.length}`}>
          <Icon name="check" size={13} />
          <span className="tcard__checklist-bar">
            <span
              className="tcard__checklist-fill"
              style={{ width: `${Math.round((doneCount / checklist.length) * 100)}%` }}
            />
          </span>
          <span className="tcard__checklist-count">
            {doneCount}/{checklist.length}
          </span>
        </div>
      )}

      <div className="tcard__bottom">
        <div className="tcard__meta">
          {task.deadline && (
            <span className={`tcard__due ${isOverdueTask(task) ? 'tcard__due--over' : ''}`}>
              <Icon name="calendar" size={13} />
              {formatDate(task.deadline)}
            </span>
          )}
          {showTrip && (
            <span className="tcard__trip" title={trip ? `Заезд: ${route?.name || ''}` : 'Без заезда'}>
              <Icon name="bus" size={13} />
              {route ? route.name : 'Без заезда'}
            </span>
          )}
          {attachments.length > 0 && (
            <span
              className="tcard__files"
              title={`Вложения: ${attachments.map((a) => a.name).join(', ')}`}
            >
              <Icon name="paperclip" size={13} /> {attachments.length}
            </span>
          )}
        </div>
        {assignee ? (
          <Avatar user={assignee} size={24} />
        ) : (
          <span className="tcard__no-assignee" title="Не назначен">
            <Icon name="user" size={14} />
          </span>
        )}
      </div>

      {reporter && (
        <div className="tcard__author">Автор: {fullName(reporter)}</div>
      )}
    </div>
  )
}

function isOverdueTask(task) {
  if (!task.deadline) return false
  if (task.status === 'done' || task.status === 'archive') return false
  const end = new Date(task.deadline)
  end.setHours(23, 59, 59, 999)
  return end.getTime() < Date.now()
}
