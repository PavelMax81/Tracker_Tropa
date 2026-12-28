// Общие вспомогательные функции

let counter = 0;

export function uid(prefix = 'id') {
  counter += 1;
  return `${prefix}_${Date.now().toString(36)}_${counter}${Math.random().toString(36).slice(2, 7)}`;
}

export function fullName(user) {
  if (!user) return 'Не назначен';
  return `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email || 'Пользователь';
}

export function shortName(user) {
  if (!user) return '—';
  return user.firstName || user.email || 'Пользователь';
}

export function initials(user) {
  if (!user) return '?';
  const a = (user.firstName || '').trim()[0] || '';
  const b = (user.lastName || '').trim()[0] || '';
  return (a + b).toUpperCase() || (user.email || '?')[0].toUpperCase();
}

const AVATAR_COLORS = 6;

export function avatarColorIndex(seed = '') {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 100000;
  }
  return (hash % AVATAR_COLORS) + 1;
}

// Склонение слов: plural(5, 'задача', 'задачи', 'задач')
export function plural(n, one, few, many) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

export function taskWord(n) {
  return plural(n, 'задача', 'задачи', 'задач');
}

export function groupBy(array, keyFn) {
  const map = new Map();
  array.forEach((item) => {
    const key = keyFn(item);
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(item);
  });
  return map;
}

// Загрузка сотрудника: чем больше активных задач, тем выше процент
export const WORKLOAD_CAPACITY = 8;

export function workload(activeCount) {
  const percent = Math.min(100, Math.round((activeCount / WORKLOAD_CAPACITY) * 100));
  let label = 'Свободен';
  let tone = 'free';
  if (percent >= 75) {
    label = 'Высокая';
    tone = 'high';
  } else if (percent >= 40) {
    label = 'Средняя';
    tone = 'mid';
  } else if (percent > 0) {
    label = 'Низкая';
    tone = 'low';
  }
  return { percent, label, tone };
}

export function formatFileSize(bytes) {
  if (!bytes && bytes !== 0) return '';
  if (bytes < 1024) return `${bytes} Б`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} КБ`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} МБ`;
}

export function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

export function debounce(fn, ms = 200) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}
