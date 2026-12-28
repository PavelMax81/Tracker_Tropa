// Статусы задач (колонки доски «Доска задач»)
export const TASK_STATUSES = [
  { id: 'backlog', label: 'К планированию' },
  { id: 'in_progress', label: 'В работе' },
  { id: 'review', label: 'Согласование' },
  { id: 'done', label: 'Готово' },
  { id: 'archive', label: 'Архив' },
];

export const statusLabel = (id) => TASK_STATUSES.find((s) => s.id === id)?.label || id;

// Типы задач: логистика, закупка, инструктаж, трансфер, документы, снаряжение
export const TASK_TYPES = [
  { id: 'logistics', label: 'Логистика', icon: 'truck' },
  { id: 'docs', label: 'Документы', icon: 'file-text' },
  { id: 'gear', label: 'Снаряжение', icon: 'backpack' },
  { id: 'briefing', label: 'Инструктаж', icon: 'megaphone' },
  { id: 'transfer', label: 'Трансфер', icon: 'bus' },
];

export const typeLabel = (id) => TASK_TYPES.find((t) => t.id === id)?.label || id;
export const typeMeta = (id) => TASK_TYPES.find((t) => t.id === id) || TASK_TYPES[0];

// Приоритеты задач
export const PRIORITIES = [
  { id: 'low', label: 'Низкий', color: '#6B8E6B' },
  { id: 'medium', label: 'Средний', color: '#D4A574' },
  { id: 'high', label: 'Высокий', color: '#C97B3A' },
  { id: 'critical', label: 'Критический', color: '#A8423F' },
];

export const priorityLabel = (id) => PRIORITIES.find((p) => p.id === id)?.label || id;
export const priorityMeta = (id) => PRIORITIES.find((p) => p.id === id) || PRIORITIES[1];

// Статусы заездов
export const TRIP_STATUSES = [
  { id: 'planning', label: 'Планируется' },
  { id: 'ready', label: 'Готовится' },
  { id: 'active', label: 'В пути' },
  { id: 'done', label: 'Завершён' },
  { id: 'archived', label: 'Архивный' },
];

export const tripStatusLabel = (id) => TRIP_STATUSES.find((s) => s.id === id)?.label || id;

// Роли сотрудников (права доступа)
export const ROLES = [
  { id: 'admin', label: 'Администратор' },
  { id: 'coordinator', label: 'Координатор' },
  { id: 'guide', label: 'Гид' },
  { id: 'accountant', label: 'Бухгалтер' },
];

export const roleLabel = (id) => ROLES.find((r) => r.id === id)?.label || id;

// Должности сотрудников
export const POSITIONS = ['Гид', 'Координатор', 'Водитель', 'Повар'];

// Типы локаций маршрута
export const LOCATION_TYPES = [
  { id: 'hut', label: 'Приют' },
  { id: 'pass', label: 'Перевал' },
  { id: 'camp', label: 'Стоянка' },
  { id: 'town', label: 'Населённый пункт' },
];

export const locationTypeLabel = (id) => LOCATION_TYPES.find((t) => t.id === id)?.label || id;

// Режимы календаря «Сезон»
export const CALENDAR_VIEWS = [
  { id: 'year', label: 'Год' },
  { id: 'month', label: 'Месяц' },
  { id: 'week', label: 'Неделя' },
  { id: 'day', label: 'День' },
];

// Группировки задач (swimlanes) доски «Доска задач»
export const SWIMLANES = [
  { id: 'none', label: 'Без группировки' },
  { id: 'trip', label: 'По заездам' },
  { id: 'assignee', label: 'По ответственным' },
  { id: 'type', label: 'По типу' },
];

// Слои календаря
export const CALENDAR_LAYERS = [
  { id: 'tasks', label: 'Задачи' },
  { id: 'stays', label: 'Бронирования жилья' },
  { id: 'transfers', label: 'Трансферы' },
];

// Префикс идентификаторов задач
export const TASK_KEY_PREFIX = 'TRP';

// Типы уведомлений
export const NOTIFICATION_TYPES = {
  assign: 'assign',
  deadline: 'deadline',
  status: 'status',
  comment: 'comment',
  trip: 'trip',
};
