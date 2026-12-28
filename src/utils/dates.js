// Работа с датами. Сроки задач хранятся строкой 'YYYY-MM-DD',
// отметки событий — полным ISO-строкой.
import { plural } from './helpers';

function pad(n) {
  return String(n).padStart(2, '0');
}

export function toLocalISO(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function todayISO() {
  return toLocalISO(new Date());
}

export function parseISODate(iso) {
  if (!iso) return null;
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

export function formatDate(iso) {
  const dt = typeof iso === 'string' && iso.length === 10 ? parseISODate(iso) : new Date(iso);
  if (!dt || Number.isNaN(dt.getTime())) return '—';
  return `${pad(dt.getDate())}.${pad(dt.getMonth() + 1)}.${dt.getFullYear()}`;
}

export function formatDateTime(isoStr) {
  if (!isoStr) return '—';
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return '—';
  return `${formatDate(toLocalISO(d))} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function relativeTime(isoStr) {
  if (!isoStr) return '';
  const diff = Date.now() - new Date(isoStr).getTime();
  if (diff < 0) return formatDateTime(isoStr);
  const min = Math.floor(diff / 60000);
  if (min < 1) return 'только что';
  if (min < 60) return `${min} мин назад`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} ч назад`;
  const days = Math.floor(h / 24);
  if (days === 1) return 'вчера';
  if (days < 7) return `${days} ${plural(days, 'день', 'дня', 'дней')} назад`;
  return formatDate(toLocalISO(new Date(isoStr)));
}

// Сколько дней осталось до даты (отрицательно — просрочено)
export function daysUntil(iso) {
  const target = parseISODate(iso);
  if (!target) return null;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}

export function isOverdue(task) {
  if (!task || !task.deadline || task.status === 'done') return false;
  const d = daysUntil(task.deadline);
  return d !== null && d < 0;
}

export function endOfCurrentWeekISO() {
  const now = new Date();
  const day = now.getDay(); // 0 — воскресенье
  const diffToSunday = day === 0 ? 0 : 7 - day;
  const sunday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diffToSunday);
  return toLocalISO(sunday);
}

export function isDueThisWeek(task) {
  if (!task || !task.deadline || task.status === 'done') return false;
  const t = task.deadline;
  return t >= todayISO() && t <= endOfCurrentWeekISO();
}

// Человекочитаемый срок: «просрочено», «сегодня», «завтра», «через N дн», дата
export function deadlineHint(iso, status) {
  if (!iso) return 'Без срока';
  if (status === 'done') return 'Выполнено';
  const d = daysUntil(iso);
  if (d < 0) {
    const n = Math.abs(d);
    return `Просрочено на ${n} ${plural(n, 'день', 'дня', 'дней')}.`;
  }
  if (d === 0) return 'Сегодня';
  if (d === 1) return 'Завтра';
  if (d <= 14) return `Через ${d} ${plural(d, 'день', 'дня', 'дней')}`;
  return formatDate(iso);
}

// Добавляет дни к сегодняшней дате (для демо-данных)
export function shiftDays(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return toLocalISO(d);
}

// ISO-метка времени, смещённая на N дней от текущего момента
export function shiftISO(days, hours = 10, minutes = 0) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hours, minutes, 0, 0);
  return d.toISOString();
}

// ── Календарные помощники (разделы «Сезон» и «Маршрут») ──────

export function addDays(date, n) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

export function startOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function startOfWeek(date) {
  const day = date.getDay(); // 0 — воскресенье
  const diff = day === 0 ? -6 : 1 - day; // неделя начинается с понедельника
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + diff);
}

export function isSameDay(a, b) {
  return (
    !!a &&
    !!b &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export const MONTHS_GENITIVE = [
  'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
  'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря',
];

export const MONTHS_NOMINATIVE = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь',
];

export const WEEKDAYS_SHORT = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

// «15–22 января 2027» или «28 декабря 2026 — 3 января 2027»
export function formatDateRange(startISO, endISO) {
  const s = parseISODate(startISO);
  const e = endISO ? parseISODate(endISO) : s;
  if (!s) return '—';
  if (!e || isSameDay(s, e)) {
    return `${s.getDate()} ${MONTHS_GENITIVE[s.getMonth()]} ${s.getFullYear()}`;
  }
  if (s.getMonth() === e.getMonth() && s.getFullYear() === e.getFullYear()) {
    return `${s.getDate()}–${e.getDate()} ${MONTHS_GENITIVE[e.getMonth()]} ${e.getFullYear()}`;
  }
  return `${s.getDate()} ${MONTHS_GENITIVE[s.getMonth()]} ${s.getFullYear()} — ${e.getDate()} ${MONTHS_GENITIVE[e.getMonth()]} ${e.getFullYear()}`;
}

// Клетки месяца для сетки календаря (6 недель × 7 дней, неделя с понедельника)
export function monthMatrix(date) {
  const first = startOfMonth(date);
  const gridStart = startOfWeek(first);
  const cells = [];
  for (let i = 0; i < 42; i += 1) {
    cells.push(addDays(gridStart, i));
  }
  return cells;
}

// 7 дней недели, содержащей дату
export function weekDays(date) {
  const start = startOfWeek(date);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

// Разница в днях между датами (b - a)
export function diffDays(a, b) {
  const da = new Date(a.getFullYear(), a.getMonth(), a.getDate());
  const db = new Date(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((db - da) / 86400000);
}

// Индекс дня в интервале: 0 — первый день заезда
export function dayIndex(startISO, date) {
  const start = parseISODate(startISO);
  if (!start) return 0;
  return diffDays(start, date);
}

// Сезонная подсветка месяца: winter (холодный), summer (тёплый), else
export function seasonOfMonth(monthIndex) {
  if ([11, 0, 1].includes(monthIndex)) return 'winter';
  if ([5, 6, 7].includes(monthIndex)) return 'summer';
  return 'mid';
}

