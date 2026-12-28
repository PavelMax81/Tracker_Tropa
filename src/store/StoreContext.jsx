// Глобальное состояние приложения с сохранением в localStorage.
// Один объект данных (db): сотрудники, маршруты, заезды, участники,
// задачи, чек-листы, уведомления, настройки. Сессия входа — отдельно.

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { buildSeed } from './seed';
import {
  daysUntil,
  formatDate,
  formatDateTime,
  isOverdue,
  todayISO,
} from '../utils/dates';
import { fullName, uid } from '../utils/helpers';
import { priorityLabel, statusLabel, tripStatusLabel } from '../utils/constants';
import {
  isAdmin,
  canManageUsers,
  canManageSettings,
  canManageRoutes,
  canManageTrips,
  canManagePayments,
  canCreateTask,
  canEditTask,
  canChangeStatus,
  canViewTask,
  canWorkOnTask,
  canDeleteTaskPermanently,
  isTripMember,
  canEditComment,
  canDeleteComment,
} from '../utils/permissions';

const DB_KEY = 'tropa_db_v1';
const SESSION_KEY = 'tropa_session_v1';

const StoreContext = createContext(null);

function loadDb() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (
        parsed &&
        Array.isArray(parsed.users) &&
        Array.isArray(parsed.trips) &&
        Array.isArray(parsed.tasks)
      ) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Не удалось загрузить данные из localStorage:', err);
  }
  const seed = buildSeed();
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(seed));
  } catch (err) {
    console.error('Не удалось сохранить демо-данные:', err);
  }
  return seed;
}

function loadSession() {
  try {
    return localStorage.getItem(SESSION_KEY) || null;
  } catch {
    return null;
  }
}

function saveDb(db) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch (err) {
    console.error('Не удалось сохранить данные:', err);
  }
}

// Готовность заезда: задачи (60%) + чек-листы (40%)
export function computeReadiness(tripId, tasks, checklists) {
  const tripTasks = tasks.filter((t) => t.tripId === tripId && t.status !== 'archive');
  const tripChecks = checklists.filter((c) => c.tripId === tripId);
  const taskPart = tripTasks.length
    ? tripTasks.filter((t) => t.status === 'done').length / tripTasks.length
    : 0;
  const items = tripChecks.flatMap((c) => c.items || []);
  const checkPart = items.length ? items.filter((i) => i.done).length / items.length : 0;
  return Math.round((taskPart * 0.6 + checkPart * 0.4) * 100);
}

export function StoreProvider({ children }) {
  const [db, setDb] = useState(loadDb);
  const [currentUserId, setCurrentUserId] = useState(loadSession);
  const [confirmRequest, setConfirmRequest] = useState(null);
  const confirmResolver = useRef(null);

  // Сохранение данных при каждом изменении
  useEffect(() => {
    saveDb(db);
  }, [db]);

  // Тема интерфейса: светлая / тёмная / природная (тёплая)
  useEffect(() => {
    const theme = db.settings?.theme || 'light';
    document.documentElement.setAttribute('data-theme', theme);
  }, [db.settings?.theme]);

  const currentUser = useMemo(
    () => db.users.find((u) => u.id === currentUserId) || null,
    [db.users, currentUserId],
  );

  // ── Уведомления ──────────────────────────────────────────────
  const pushNotification = (list, { userId, type, text, taskId = null, key = null, read = false }) => {
    if (!userId) return list;
    if (key && list.some((n) => n.key === key)) return list;
    const notification = {
      id: uid('n'),
      userId,
      type,
      taskId,
      key,
      text,
      read,
      createdAt: new Date().toISOString(),
    };
    return [notification, ...list];
  };

  // Проверки дедлайнов при входе: «приближается» и «просрочено»
  useEffect(() => {
    if (!currentUserId) return;

    setDb((prev) => {
      const today = todayISO();
      let notifications = prev.notifications;
      let changed = false;

      prev.tasks.forEach((task) => {
        if (!task.deadline || task.status === 'done' || task.status === 'archive') return;
        if (task.assigneeId !== currentUserId) return;

        const days = daysUntil(task.deadline);
        if (days !== null && days < 0) {
          const key = `overdue:${task.id}:${currentUserId}`;
          const before = notifications.length;
          notifications = pushNotification(notifications, {
            userId: currentUserId,
            type: 'deadline',
            taskId: task.id,
            key,
            text: `Задача ${task.key} стала просроченной: ${task.title}`,
          });
          if (notifications.length !== before) changed = true;
        } else if (days !== null && days <= 3) {
          const key = `soon:${task.id}:${today}:${currentUserId}`;
          const before = notifications.length;
          notifications = pushNotification(notifications, {
            userId: currentUserId,
            type: 'deadline',
            taskId: task.id,
            key,
            text:
              days === 0
                ? `Сегодня дедлайн задачи ${task.key}: ${task.title}`
                : `Приближается дедлайн задачи ${task.key} (${formatDate(task.deadline)}): ${task.title}`,
          });
          if (notifications.length !== before) changed = true;
        }
      });

      if (!changed) return prev;
      return { ...prev, notifications };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUserId]);

  // ── Авторизация ──────────────────────────────────────────────
  const login = useCallback((email, password) => {
    const normalized = String(email || '').trim().toLowerCase();
    const user = db.users.find((u) => u.email.toLowerCase() === normalized);
    if (!user || user.password !== password) {
      return { ok: false, error: 'Неверная почта или пароль' };
    }
    setCurrentUserId(user.id);
    try {
      localStorage.setItem(SESSION_KEY, user.id);
    } catch {
      /* ignore */
    }
    return { ok: true };
  }, [db.users]);

  const logout = useCallback(() => {
    setCurrentUserId(null);
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      /* ignore */
    }
  }, []);

  // ── Сотрудники ───────────────────────────────────────────────
  const createUser = useCallback((data) => {
    // Создавать сотрудников может только администратор
    if (!canManageUsers(currentUser)) {
      return { ok: false, error: 'Недостаточно прав: сотрудников создаёт администратор' };
    }
    let result = { ok: false, error: 'Ошибка' };
    setDb((prev) => {
      const email = String(data.email || '').trim().toLowerCase();
      if (prev.users.some((u) => u.email.toLowerCase() === email)) {
        result = { ok: false, error: 'Сотрудник с такой почтой уже существует' };
        return prev;
      }
      const user = {
        id: uid('u'),
        email,
        password: data.password || 'demo1234',
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim(),
        position: data.position.trim() || 'Гид',
        role: data.role || 'guide',
        avatar: null,
        createdAt: new Date().toISOString(),
      };
      result = { ok: true, user };
      return { ...prev, users: [...prev.users, user] };
    });
    return result;
  }, [currentUser]);

  const updateUser = useCallback((id, patch) => {
    const self = id === currentUserId;
    // Чужие профили редактирует только администратор; роль себе сменить нельзя
    if (!self && !canManageUsers(currentUser)) return;
    if (self && patch.role && patch.role !== currentUser.role && !canManageUsers(currentUser)) return;
    setDb((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === id ? { ...u, ...patch } : u)),
    }));
  }, [currentUser, currentUserId]);

  const deleteUser = useCallback((id) => {
    // Удалять сотрудников может только администратор
    if (!canManageUsers(currentUser)) return;
    setDb((prev) => {
      const target = prev.users.find((u) => u.id === id);
      if (!target) return prev;
      const fallback = prev.users.find((u) => u.role === 'admin' && u.id !== id) || prev.users[0];

      const tasks = prev.tasks.map((t) => {
        const patch = {};
        if (t.assigneeId === id) patch.assigneeId = fallback.id;
        if (t.reporterId === id) patch.reporterId = fallback.id;
        return Object.keys(patch).length ? { ...t, ...patch } : t;
      });
      const trips = prev.trips.map((tr) => {
        const patch = {};
        if (tr.guideIds?.includes(id)) {
          patch.guideIds = tr.guideIds.filter((g) => g !== id);
        }
        if (tr.assignments?.some((a) => a.userId === id)) {
          patch.assignments = tr.assignments.filter((a) => a.userId !== id);
        }
        return Object.keys(patch).length ? { ...tr, ...patch } : tr;
      });
      const notifications = prev.notifications.filter((n) => n.userId !== id);
      return {
        ...prev,
        users: prev.users.filter((u) => u.id !== id),
        tasks,
        trips,
        notifications,
      };
    });
  }, [currentUser]);

  // ── Маршруты ─────────────────────────────────────────────────
  const createRoute = useCallback((data) => {
    // Маршруты-шаблоны создаёт администратор или координатор
    if (!canManageRoutes(currentUser)) return null;
    let created = null;
    setDb((prev) => {
      const route = {
        id: uid('r'),
        name: data.name.trim(),
        region: (data.region || '').trim(),
        days: Number(data.days) || 5,
        difficulty: data.difficulty || 'Средняя',
        summary: (data.summary || '').trim(),
        photo: data.photo || { emoji: '🥾', from: '#6B8E6B', to: '#2D5F4F' },
        locations: data.locations || [],
        checklistTemplate: data.checklistTemplate || [],
      };
      created = route;
      return { ...prev, routes: [...prev.routes, route] };
    });
    return created;
  }, [currentUser]);

  const updateRoute = useCallback((id, patch) => {
    if (!canManageRoutes(currentUser)) return;
    setDb((prev) => ({
      ...prev,
      routes: prev.routes.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    }));
  }, [currentUser]);

  // ── Заезды ───────────────────────────────────────────────────
  const createTrip = useCallback((data) => {
    // Заезды создаёт администратор или координатор
    if (!canManageTrips(currentUser)) return null;
    let created = null;
    setDb((prev) => {
      const now = new Date().toISOString();
      const trip = {
        id: uid('trip'),
        routeId: data.routeId,
        startDate: data.startDate,
        endDate: data.endDate || data.startDate,
        guideIds: data.guideIds || [],
        participantIds: data.participantIds || [],
        status: data.status || 'planning',
        rating: null,
        notes: (data.notes || '').trim(),
        assignments: data.assignments || [],
        createdAt: now,
        updatedAt: now,
      };
      created = trip;

      let notifications = prev.notifications;
      (trip.guideIds || []).forEach((guideId) => {
        notifications = pushNotification(notifications, {
          userId: guideId,
          type: 'trip',
          key: `trip:${trip.id}:${guideId}`,
          text: `Вы назначены в заезд с ${formatDate(trip.startDate)}`,
        });
      });

      return { ...prev, trips: [...prev.trips, trip], notifications };
    });
    return created;
  }, [currentUser]);

  const updateTrip = useCallback((id, patch) => {
    setDb((prev) => {
      const trip = prev.trips.find((t) => t.id === id);
      if (!trip) return prev;
      // Админ/координатор — всё; гид (член заезда) — только полевой отчёт
      // и сценарий; остальные — без правок
      const manager = canManageTrips(currentUser);
      const fieldKeys = ['scenario', 'arrivedAt', 'fieldPhotos'];
      const guideAllowed =
        isTripMember(currentUser, trip) &&
        Object.keys(patch).every((k) => fieldKeys.includes(k));
      if (!manager && !guideAllowed) return prev;
      const now = new Date().toISOString();
      const changes = [];

      if (patch.status && patch.status !== trip.status) {
        changes.push(`Статус: ${tripStatusLabel(trip.status)} → ${tripStatusLabel(patch.status)}`);
      }
      if (patch.startDate && patch.startDate !== trip.startDate) {
        changes.push(`Даты изменены: ${trip.startDate} → ${patch.startDate}`);
      }

      let notifications = prev.notifications;
      if (patch.status && patch.status !== trip.status) {
        trip.guideIds?.forEach((guideId) => {
          notifications = pushNotification(notifications, {
            userId: guideId,
            type: 'trip',
            key: `trip:${id}:${patch.status}:${guideId}`,
            text: `Заезд (${formatDate(trip.startDate)}): статус → ${tripStatusLabel(patch.status)}`,
          });
        });
      }

      return {
        ...prev,
        trips: prev.trips.map((t) => (t.id === id ? { ...t, ...patch, updatedAt: now } : t)),
        notifications,
        ...(changes.length ? {} : {}),
      };
    });
  }, [currentUser]);

  // ── Участники ────────────────────────────────────────────────
  const addParticipant = useCallback((data) => {
    if (!canManageTrips(currentUser)) return null;
    let created = null;
    setDb((prev) => {
      const participant = {
        id: uid('g'),
        name: data.name.trim(),
        phone: (data.phone || '').trim(),
        tripId: data.tripId,
        paid: !!data.paid,
        createdAt: new Date().toISOString(),
      };
      created = participant;
      const trips = prev.trips.map((t) =>
        t.id === data.tripId
          ? { ...t, participantIds: [...(t.participantIds || []), participant.id] }
          : t,
      );
      return { ...prev, participants: [...prev.participants, participant], trips };
    });
    return created;
  }, [currentUser]);

  const updateParticipant = useCallback((id, patch) => {
    setDb((prev) => {
      const participant = prev.participants.find((p) => p.id === id);
      if (!participant) return prev;
      // Данные участника — админ/координатор; статус оплаты — ещё и бухгалтер
      const manager = canManageTrips(currentUser);
      const paidOnly =
        canManagePayments(currentUser) && Object.keys(patch).every((k) => k === 'paid');
      if (!manager && !paidOnly) return prev;
      return {
        ...prev,
        participants: prev.participants.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      };
    });
  }, [currentUser]);

  const removeParticipant = useCallback((id) => {
    if (!canManageTrips(currentUser)) return;
    setDb((prev) => ({
      ...prev,
      participants: prev.participants.filter((p) => p.id !== id),
      trips: prev.trips.map((t) => ({
        ...t,
        participantIds: (t.participantIds || []).filter((p) => p !== id),
      })),
    }));
  }, [currentUser]);

  // ── Задачи ───────────────────────────────────────────────────
  const createTask = useCallback(
    (data) => {
      // Задачи создаёт администратор, координатор и гид (не бухгалтер)
      if (!canCreateTask(currentUser)) return null;
      let created = null;
      setDb((prev) => {
        const now = new Date().toISOString();
        const seq = (prev.meta?.taskSeq || 0) + 1;
        const task = {
          id: uid('t'),
          key: `TRP-${seq}`,
          title: data.title.trim(),
          description: (data.description || '').trim(),
          tripId: data.tripId,
          type: data.type || 'logistics',
          status: data.status || 'backlog',
          assigneeId: data.assigneeId,
          reporterId: data.reporterId || currentUserId,
          priority: data.priority || 'medium',
          createdAt: now,
          deadline: data.deadline || '',
          tags: data.tags || [],
          checklist: [],
          attachments: data.attachments || [],
          comments: [],
          history: [{ id: uid('h'), at: now, byId: currentUserId, text: 'Задача создана' }],
          updatedAt: now,
        };
        created = task;

        let notifications = prev.notifications;
        if (task.assigneeId && task.assigneeId !== currentUserId) {
          notifications = pushNotification(notifications, {
            userId: task.assigneeId,
            type: 'assign',
            taskId: task.id,
            text: `Вам назначена задача ${task.key}: ${task.title}`,
          });
        }

        return {
          ...prev,
          tasks: [...prev.tasks, task],
          meta: { ...prev.meta, taskSeq: seq },
          notifications,
        };
      });
      return created;
    },
    [currentUserId, currentUser],
  );

  const updateTask = useCallback(
    (id, patch) => {
      setDb((prev) => {
        const task = prev.tasks.find((t) => t.id === id);
        if (!task) return prev;
        // Только статус может менять ответственный (и админ/координатор);
        // остальные поля — только админ и координатор
        const statusOnly = Object.keys(patch).every((k) => k === 'status' || k === 'updatedAt');
        const allowed = statusOnly
          ? canChangeStatus(currentUser, task)
          : canEditTask(currentUser, task);
        if (!allowed) return prev;
        const now = new Date().toISOString();
        const changes = [];

        if (patch.status && patch.status !== task.status) {
          changes.push(`Статус: ${statusLabel(task.status)} → ${statusLabel(patch.status)}`);
        }
        if (patch.assigneeId && patch.assigneeId !== task.assigneeId) {
          const from = prev.users.find((u) => u.id === task.assigneeId);
          const to = prev.users.find((u) => u.id === patch.assigneeId);
          changes.push(`Ответственный: ${fullName(from)} → ${fullName(to)}`);
        }
        if (patch.deadline !== undefined && patch.deadline !== task.deadline) {
          changes.push(
            `Срок: ${task.deadline ? formatDate(task.deadline) : 'не указан'} → ${
              patch.deadline ? formatDate(patch.deadline) : 'не указан'
            }`,
          );
        }
        if (patch.priority && patch.priority !== task.priority) {
          changes.push(`Приоритет: ${priorityLabel(task.priority)} → ${priorityLabel(patch.priority)}`);
        }
        if (patch.type && patch.type !== task.type) changes.push('Тип задачи изменён');
        if (patch.tripId && patch.tripId !== task.tripId) changes.push('Заезд изменён');
        if (patch.title && patch.title !== task.title) changes.push('Название изменено');
        if (patch.description !== undefined && patch.description !== task.description) {
          changes.push('Описание изменено');
        }
        if (patch.tags && JSON.stringify(patch.tags) !== JSON.stringify(task.tags)) {
          changes.push('Теги изменены');
        }

        const history = changes.length
          ? [
              ...changes.map((text, i) => ({ id: uid('h'), at: now, byId: currentUserId, text })),
              ...task.history,
            ]
          : task.history;

        const updated = { ...task, ...patch, history, updatedAt: now };

        let notifications = prev.notifications;
        if (patch.assigneeId && patch.assigneeId !== task.assigneeId) {
          notifications = pushNotification(notifications, {
            userId: patch.assigneeId,
            type: 'assign',
            taskId: task.id,
            text: `Вам назначена задача ${task.key}: ${task.title}`,
          });
        }
        if (patch.status && patch.status !== task.status) {
          [task.assigneeId, task.reporterId].forEach((userId) => {
            notifications = pushNotification(notifications, {
              userId,
              type: 'status',
              taskId: task.id,
              text: `Статус задачи ${task.key} изменён: ${statusLabel(task.status)} → ${statusLabel(patch.status)}`,
            });
          });
        }

        return { ...prev, tasks: prev.tasks.map((t) => (t.id === id ? updated : t)), notifications };
      });
    },
    [currentUserId, currentUser],
  );

  const moveTask = useCallback((id, status) => updateTask(id, { status }), [updateTask]);

  const deleteTask = useCallback((id) => {
    // Бессмертное удаление — только администратор
    if (!canDeleteTaskPermanently(currentUser)) return;
    setDb((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== id),
      notifications: prev.notifications.filter((n) => n.taskId !== id),
    }));
  }, [currentUser]);

  // ── Чек-лист задачи ──────────────────────────────────────────
  const toggleTaskChecklistItem = useCallback((taskId, itemId) => {
    setDb((prev) => {
      const task = prev.tasks.find((t) => t.id === taskId);
      if (!task) return prev;
      const trip = prev.trips.find((t) => t.id === task.tripId) || null;
      if (!canWorkOnTask(currentUser, task, trip)) return prev;
      return {
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                checklist: (t.checklist || []).map((c) =>
                  c.id === itemId ? { ...c, done: !c.done } : c,
                ),
                updatedAt: new Date().toISOString(),
              }
            : t,
        ),
      };
    });
  }, [currentUser]);

  const addTaskChecklistItem = useCallback((taskId, title) => {
    if (!title.trim()) return;
    setDb((prev) => {
      const task = prev.tasks.find((t) => t.id === taskId);
      if (!task) return prev;
      const trip = prev.trips.find((t) => t.id === task.tripId) || null;
      if (!canWorkOnTask(currentUser, task, trip)) return prev;
      return {
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                checklist: [
                  ...(t.checklist || []),
                  { id: uid('cl'), title: title.trim(), done: false },
                ],
                updatedAt: new Date().toISOString(),
              }
            : t,
        ),
      };
    });
  }, [currentUser]);

  // ── Чек-листы заездов ────────────────────────────────────────
  const toggleChecklistItem = useCallback((checklistId, itemId) => {
    setDb((prev) => {
      const cl = prev.checklists.find((c) => c.id === checklistId);
      const trip = cl ? prev.trips.find((t) => t.id === cl.tripId) || null : null;
      // Чек-листами заезда управляют админ/координатор и гиды этого заезда
      if (!cl || !(canManageTrips(currentUser) || isTripMember(currentUser, trip))) return prev;
      return {
        ...prev,
        checklists: prev.checklists.map((c) =>
          c.id === checklistId
            ? {
                ...c,
                items: c.items.map((i) => (i.id === itemId ? { ...i, done: !i.done } : i)),
              }
            : c,
        ),
      };
    });
  }, [currentUser]);

  const addChecklist = useCallback((tripId, title) => {
    if (!title.trim()) return;
    setDb((prev) => {
      const trip = prev.trips.find((t) => t.id === tripId) || null;
      if (!(canManageTrips(currentUser) || isTripMember(currentUser, trip))) return prev;
      return {
        ...prev,
        checklists: [
          ...prev.checklists,
          { id: uid('ck'), tripId, title: title.trim(), items: [] },
        ],
      };
    });
  }, [currentUser]);

  const addChecklistItem = useCallback((checklistId, title) => {
    if (!title.trim()) return;
    setDb((prev) => {
      const cl = prev.checklists.find((c) => c.id === checklistId);
      const trip = cl ? prev.trips.find((t) => t.id === cl.tripId) || null : null;
      if (!cl || !(canManageTrips(currentUser) || isTripMember(currentUser, trip))) return prev;
      return {
        ...prev,
        checklists: prev.checklists.map((c) =>
          c.id === checklistId
            ? { ...c, items: [...c.items, { id: uid('ci'), title: title.trim(), done: false }] }
            : c,
        ),
      };
    });
  }, [currentUser]);

  // ── Комментарии ──────────────────────────────────────────────
  const addComment = useCallback(
    (taskId, text) => {
      setDb((prev) => {
        const task = prev.tasks.find((t) => t.id === taskId);
        if (!task || !text.trim()) return prev;
        const trip = prev.trips.find((t) => t.id === task.tripId) || null;
        // Комментировать может тот, кто видит задачу
        if (!canViewTask(currentUser, task, trip)) return prev;
        const now = new Date().toISOString();
        const comment = {
          id: uid('c'),
          authorId: currentUserId,
          text: text.trim(),
          createdAt: now,
          updatedAt: null,
        };

        let notifications = prev.notifications;
        [task.assigneeId, task.reporterId].forEach((userId) => {
          notifications = pushNotification(notifications, {
            userId,
            type: 'comment',
            taskId: task.id,
            text: `Новый комментарий в задаче ${task.key}: ${task.title}`,
          });
        });

        return {
          ...prev,
          tasks: prev.tasks.map((t) =>
            t.id === taskId ? { ...t, comments: [...t.comments, comment], updatedAt: now } : t,
          ),
          notifications,
        };
      });
    },
    [currentUserId, currentUser],
  );

  const updateComment = useCallback((taskId, commentId, text) => {
    setDb((prev) => {
      const task = prev.tasks.find((t) => t.id === taskId);
      const comment = task?.comments.find((c) => c.id === commentId);
      // Править комментарий может только автор (админ — чужой тоже)
      if (!task || !comment || !canEditComment(currentUser, comment)) return prev;
      return {
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                comments: t.comments.map((c) =>
                  c.id === commentId ? { ...c, text: text.trim(), updatedAt: new Date().toISOString() } : c,
                ),
              }
            : t,
        ),
      };
    });
  }, [currentUser]);

  const deleteComment = useCallback((taskId, commentId) => {
    setDb((prev) => {
      const task = prev.tasks.find((t) => t.id === taskId);
      const comment = task?.comments.find((c) => c.id === commentId);
      if (!task || !comment || !canDeleteComment(currentUser, comment)) return prev;
      return {
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId ? { ...t, comments: t.comments.filter((c) => c.id !== commentId) } : t,
        ),
      };
    });
  }, [currentUser]);

  // ── Уведомления ──────────────────────────────────────────────
  const markNotificationRead = useCallback((id) => {
    setDb((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        // Помечать можно только свои уведомления
        n.id === id && n.userId === currentUserId ? { ...n, read: true } : n,
      ),
    }));
  }, [currentUserId]);

  const markAllNotificationsRead = useCallback(() => {
    setDb((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.userId === currentUserId ? { ...n, read: true } : n,
      ),
    }));
  }, [currentUserId]);

  // ── Настройки ────────────────────────────────────────────────
  const setTheme = useCallback((theme) => {
    setDb((prev) => ({ ...prev, settings: { ...prev.settings, theme } }));
  }, []);

  const setIntegration = useCallback((key, value) => {
    // Интеграциями управляет администратор и координатор
    if (!canManageSettings(currentUser)) return;
    setDb((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        integrations: { ...(prev.settings?.integrations || {}), [key]: value },
      },
    }));
  }, [currentUser]);

  const resetDemoData = useCallback(() => {
    // Сброс демо-данных — только администратор
    if (!isAdmin(currentUser)) return;
    const seed = buildSeed();
    setDb(seed);
  }, [currentUser]);

  // ── Диалог подтверждения ─────────────────────────────────────
  const askConfirm = useCallback((options) => {
    setConfirmRequest(options);
    return new Promise((resolve) => {
      confirmResolver.current = resolve;
    });
  }, []);

  const resolveConfirm = useCallback((answer) => {
    setConfirmRequest(null);
    if (confirmResolver.current) {
      confirmResolver.current(answer);
      confirmResolver.current = null;
    }
  }, []);

  const value = useMemo(() => {
    const getTrip = (id) => db.trips.find((t) => t.id === id) || null;
    const getRoute = (id) => db.routes.find((r) => r.id === id) || null;
    return {
      db,
      currentUser,
      currentUserId,
      // авторизация
      login,
      logout,
      // сотрудники
      createUser,
      updateUser,
      deleteUser,
      // маршруты
      createRoute,
      updateRoute,
      // заезды
      createTrip,
      updateTrip,
      // участники
      addParticipant,
      updateParticipant,
      removeParticipant,
      // задачи
      createTask,
      updateTask,
      moveTask,
      deleteTask,
      // чек-листы
      toggleTaskChecklistItem,
      addTaskChecklistItem,
      toggleChecklistItem,
      addChecklist,
      addChecklistItem,
      // комментарии
      addComment,
      updateComment,
      deleteComment,
      // уведомления
      markNotificationRead,
      markAllNotificationsRead,
      // настройки
      setTheme,
      setIntegration,
      resetDemoData,
      // диалог подтверждения
      askConfirm,
      confirmRequest,
      resolveConfirm,
      // удобные селекторы
      users: db.users,
      routes: db.routes,
      trips: db.trips,
      participants: db.participants,
      tasks: db.tasks,
      checklists: db.checklists,
      notifications: db.notifications.filter((n) => n.userId === currentUserId),
      unreadCount: db.notifications.filter((n) => n.userId === currentUserId && !n.read).length,
      getUser: (id) => db.users.find((u) => u.id === id) || null,
      getRoute,
      getTrip,
      getTask: (id) => db.tasks.find((t) => t.id === id) || null,
      getParticipant: (id) => db.participants.find((p) => p.id === id) || null,
      readiness: (tripId) => computeReadiness(tripId, db.tasks, db.checklists),
    };
  }, [
    db,
    currentUser,
    currentUserId,
    login,
    logout,
    createUser,
    updateUser,
    deleteUser,
    createRoute,
    updateRoute,
    createTrip,
    updateTrip,
    addParticipant,
    updateParticipant,
    removeParticipant,
    createTask,
    updateTask,
    moveTask,
    deleteTask,
    toggleTaskChecklistItem,
    addTaskChecklistItem,
    toggleChecklistItem,
    addChecklist,
    addChecklistItem,
    addComment,
    updateComment,
    deleteComment,
    markNotificationRead,
    markAllNotificationsRead,
    setTheme,
    setIntegration,
    resetDemoData,
    askConfirm,
    confirmRequest,
    resolveConfirm,
  ]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore должен использоваться внутри StoreProvider');
  return ctx;
}

// ── Селекторы, не зависящие от хранилища ───────────────────────

export function activeTasksOf(tasks, userId) {
  return tasks.filter((t) => t.assigneeId === userId && t.status !== 'done' && t.status !== 'archive');
}

export function overdueTasksOf(tasks, userId) {
  return tasks.filter((t) => t.assigneeId === userId && isOverdue(t));
}

// Ближайшие дедлайны пользователя (просроченные — первыми)
export function nearestDeadlines(tasks, userId, limit = 5) {
  return tasks
    .filter((t) => t.assigneeId === userId && t.deadline && t.status !== 'done' && t.status !== 'archive')
    .sort((a, b) => (a.deadline < b.deadline ? -1 : a.deadline > b.deadline ? 1 : 0))
    .slice(0, limit);
}

// Задачи заезда, отсортированные по дедлайну
export function tripTasks(tasks, tripId) {
  return tasks
    .filter((t) => t.tripId === tripId)
    .sort((a, b) => (a.deadline || '9999') < (b.deadline || '9999') ? -1 : 1);
}

export function formatNotificationDate(iso) {
  return formatDateTime(iso);
}
