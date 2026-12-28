import {
  PRIORITIES,
  ROLES,
  TASK_STATUSES,
  TASK_TYPES,
  TRIP_STATUSES,
} from '../utils/constants';

// Цветовая метка статуса задачи (колонка доски)
export function StatusBadge({ status, size = 'md' }) {
  const meta = TASK_STATUSES.find((s) => s.id === status);
  return (
    <span className={`badge badge--status badge--status-${status} badge--${size}`}>
      {meta?.label || status}
    </span>
  );
}

// Цветовая метка приоритета
export function PriorityBadge({ priority, size = 'md' }) {
  const meta = PRIORITIES.find((p) => p.id === priority);
  return (
    <span className={`badge badge--priority badge--priority-${priority} badge--${size}`}>
      <span className="badge__dot" />
      {meta?.label || priority}
    </span>
  );
}

// Метка типа задачи (логистика, документы, снаряжение…)
export function TypeBadge({ type, size = 'md' }) {
  const meta = TASK_TYPES.find((t) => t.id === type);
  return (
    <span className={`badge badge--type badge--type-${type} badge--${size}`}>
      {meta?.label || type}
    </span>
  );
}

// Цветовая метка статуса заезда
export function TripStatusBadge({ status, size = 'md' }) {
  const meta = TRIP_STATUSES.find((s) => s.id === status);
  return (
    <span className={`badge badge--trip badge--trip-${status} badge--${size}`}>
      {meta?.label || status}
    </span>
  );
}

// Метка роли сотрудника
export function RoleBadge({ role, size = 'md' }) {
  const meta = ROLES.find((r) => r.id === role);
  return (
    <span className={`badge badge--role badge--role-${role} badge--${size}`}>
      {meta?.label || role}
    </span>
  );
}
