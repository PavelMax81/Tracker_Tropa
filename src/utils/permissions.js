// Права доступа в зависимости от роли (ТЗ: админ, координатор, гид, бухгалтер).
//
// Матрица прав (реализована в UI и дублируется проверками в StoreContext):
//  администратор — полный доступ, сотрудники, бессмертное удаление, сброс демо-данных;
//  координатор   — маршруты, заезды, задачи (полное управление), участники,
//                  чек-листы, уведомления, настройки;
//  гид           — только свои заезды: задачи (создание, статусы своих задач),
//                  чек-листы, сценарий, полевой отчёт, комментарии;
//  бухгалтер     — просмотр всех заездов, статусы оплаты участников, отчёты;
//                  без создания заездов/задач и без управления сотрудниками.

export const isAdmin = (user) => user?.role === 'admin';
export const isCoordinator = (user) => user?.role === 'coordinator';
export const isGuide = (user) => user?.role === 'guide';
export const isAccountant = (user) => user?.role === 'accountant';

// Участие сотрудника в заезде (гид или член экипажа)
export function isTripMember(user, trip) {
  if (!user || !trip) return false;
  return (trip.guideIds || []).includes(user.id);
}

// Просмотр заезда: админ и координаторы — все, бухгалтер — все (оплаты, отчёты),
// гид — только свои заезды
export function canViewTrip(user, trip) {
  if (!user || !trip) return false;
  if (isAdmin(user) || isCoordinator(user) || isAccountant(user)) return true;
  return isTripMember(user, trip);
}

// Создание и редактирование заездов
export function canManageTrips(user) {
  return isAdmin(user) || isCoordinator(user);
}

export function canEditTrip(user, trip) {
  if (!user) return false;
  if (isAdmin(user) || isCoordinator(user)) return true;
  return isTripMember(user, trip);
}

// Создание задач на доске задач
export function canCreateTask(user) {
  return isAdmin(user) || isCoordinator(user) || isGuide(user);
}

// Полное редактирование задачи (поля, сроки, исполнитель)
export function canEditTask(user, task) {
  if (!user || !task) return false;
  if (isAdmin(user) || isCoordinator(user)) return true;
  return false;
}

// Смена статуса: админ, координатор, ответственный за задачей
export function canChangeStatus(user, task) {
  if (!user || !task) return false;
  if (isAdmin(user) || isCoordinator(user)) return true;
  return task.assigneeId === user.id;
}

// Архивирование и восстановление задач
export function canArchiveTask(user, task) {
  return canChangeStatus(user, task);
}

// Комментарии может оставлять любой, кто видит заезд
export function canComment(user) {
  return !!user;
}

export function canDeleteComment(user, comment) {
  if (!user || !comment) return false;
  return isAdmin(user) || comment.authorId === user.id;
}

export function canEditComment(user, comment) {
  if (!user || !comment) return false;
  return comment.authorId === user.id;
}

// Управление сотрудниками и настройками
export function canManageUsers(user) {
  return isAdmin(user);
}

export function canManageSettings(user) {
  return isAdmin(user) || isCoordinator(user);
}

// Финансовые вопросы — бухгалтер
export function canViewFinances(user) {
  return isAdmin(user) || isAccountant(user);
}

// ── Дополнительные правила для экранов и хранилища ─────────────

// Видимость задачи: админ/координатор/бухгалтер — все задачи,
// гид — задачи своих заездов и задачи, где он автор или исполнитель
export function canViewTask(user, task, trip) {
  if (!user || !task) return false;
  if (isAdmin(user) || isCoordinator(user) || isAccountant(user)) return true;
  if (task.assigneeId === user.id || task.reporterId === user.id) return true;
  return isTripMember(user, trip);
}

// Работа с чек-листом задачи (отметки и добавление пунктов)
export function canWorkOnTask(user, task, trip) {
  if (!user || !task) return false;
  if (isAdmin(user) || isCoordinator(user)) return true;
  if (task.assigneeId === user.id || task.reporterId === user.id) return true;
  if (isGuide(user)) return isTripMember(user, trip);
  return false;
}

// Управление участниками заезда (добавление, удаление, данные)
export function canManageParticipants(user) {
  return canManageTrips(user);
}

// Статус оплаты участника — админ, координатор, бухгалтер
export function canManagePayments(user) {
  return isAdmin(user) || isCoordinator(user) || isAccountant(user);
}

// Полное удаление задачи (навсегда) — только администратор
export function canDeleteTaskPermanently(user) {
  return isAdmin(user);
}

// Маршруты-шаблоны (создание и редактирование)
export function canManageRoutes(user) {
  return isAdmin(user) || isCoordinator(user);
}
