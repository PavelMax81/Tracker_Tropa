import { useState } from 'react';
import { useStore } from '../store/StoreContext';
import TaskCard from './TaskCard';
import Icon from './Icon';
import { TASK_STATUSES, SWIMLANES, typeLabel } from '../utils/constants';
import { fullName } from '../utils/helpers';

function BoardColumns({ tasks, onMove, onOpen, compact, justDropped, onDrop }) {
  const { db } = useStore();
  const [dragOver, setDragOver] = useState(null);

  const handleDrop = (e, status) => {
    e.preventDefault();
    setDragOver(null);
    const id = e.dataTransfer.getData('text/task-id');
    if (id) {
      onMove?.(id, status);
      onDrop?.(id);
    }
  };

  return (
    <div className={`kanban ${compact ? 'kanban--compact' : ''}`}>
      {TASK_STATUSES.map((column) => {
        const items = tasks.filter((t) => t.status === column.id);
        return (
          <div
            key={column.id}
            className={`kanban__column ${dragOver === column.id ? 'is-dragover' : ''}`}
            onDragOver={(e) => {
              e.preventDefault();
              e.dataTransfer.dropEffect = 'move';
              setDragOver(column.id);
            }}
            onDragLeave={() => setDragOver((prev) => (prev === column.id ? null : prev))}
            onDrop={(e) => handleDrop(e, column.id)}
          >
            <div className={`kanban__header kanban__header--${column.id}`}>
              <span className="kanban__title">{column.label}</span>
              <span className="kanban__count">{items.length}</span>
            </div>
            <div className="kanban__list">
              {items.length === 0 ? (
                <div className="kanban__empty">Пусто</div>
              ) : (
                items.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onMove={onMove}
                    onOpen={onOpen}
                    justDropped={justDropped === task.id}
                    showTrip={!compact}
                  />
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Доска задач (Kanban): колонки по статусам (ТЗ), группировки
// (swimlanes), перетаскивание с подсветкой зоны сброса.
export default function KanbanBoard({ tasks, onMove, onOpen, swimlane = 'none' }) {
  const { getTrip, getRoute, getUser, users } = useStore();
  const [justDropped, setJustDropped] = useState(null);

  const markDropped = (id) => {
    setJustDropped(id);
    setTimeout(() => setJustDropped(null), 300);
  };

  if (swimlane === 'none') {
    return (
      <div className="board-wrap">
        <BoardColumns
          tasks={tasks}
          onMove={onMove}
          onOpen={onOpen}
          justDropped={justDropped}
          onDrop={markDropped}
        />
        <div className="kanban__hint">
          <Icon name="columns" size={14} /> Перетащите карточку в другую колонку, чтобы изменить статус
        </div>
      </div>
    );
  }

  // Разбивка задач на группы (по заезду, исполнителю, типу)
  const lanes = [];
  if (swimlane === 'trip') {
    const map = new Map();
    tasks.forEach((t) => {
      const key = t.tripId || 'none';
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(t);
    });
    map.forEach((items, key) => {
      const trip = key === 'none' ? null : getTrip(key);
      const route = trip ? getRoute(trip.routeId) : null;
      lanes.push({
        key,
        label: route ? route.name : 'Без заезда',
        icon: 'tent',
        items,
      });
    });
  } else if (swimlane === 'assignee') {
    const map = new Map();
    tasks.forEach((t) => {
      const key = t.assigneeId || 'none';
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(t);
    });
    // Сначала сотрудники с задачами, потом «Не назначен»
    users
      .filter((u) => map.has(u.id))
      .forEach((u) => lanes.push({ key: u.id, label: fullName(u), icon: 'user', items: map.get(u.id) }));
    if (map.has('none')) {
      lanes.push({ key: 'none', label: 'Не назначен', icon: 'user', items: map.get('none') });
    }
  } else if (swimlane === 'type') {
    const map = new Map();
    tasks.forEach((t) => {
      const key = t.type || 'logistics';
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(t);
    });
    map.forEach((items, key) => {
      lanes.push({ key, label: typeLabel(key), icon: 'tag', items });
    });
  }

  lanes.sort((a, b) => b.items.length - a.items.length);

  return (
    <div className="board-wrap board-wrap--lanes">
      {lanes.map((lane) => (
        <section key={lane.key} className="lane">
          <header className="lane__header">
            <span className="lane__title">
              <Icon name={lane.icon} size={15} />
              {lane.label}
            </span>
            <span className="lane__count">{lane.items.length}</span>
          </header>
          <BoardColumns
            tasks={lane.items}
            onMove={onMove}
            onOpen={onOpen}
            compact
            justDropped={justDropped}
            onDrop={markDropped}
          />
        </section>
      ))}
      {lanes.length === 0 && <div className="kanban__empty">Нет задач по выбранным фильтрам</div>}
    </div>
  );
}
