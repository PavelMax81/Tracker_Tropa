import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/StoreContext';
import Icon from './Icon';
import Avatar from './Avatar';
import { StatusBadge, TripStatusBadge } from './Badges';
import Modal from './Modal';
import { fullName } from '../utils/helpers';
import { formatDate } from '../utils/dates';

// Глобальный поиск: маршруты, заезды, задачи и сотрудники
export default function GlobalSearch({ variant = 'inline' }) {
  const { routes, trips, tasks, users } = useStore();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return null;
    return {
      routes: routes
        .filter((r) => r.name.toLowerCase().includes(q) || r.region?.toLowerCase().includes(q))
        .slice(0, 4),
      trips: trips
        .filter((t) => {
          const route = routes.find((r) => r.id === t.routeId);
          return (
            route?.name.toLowerCase().includes(q) ||
            formatDate(t.startDate).includes(q) ||
            t.notes?.toLowerCase().includes(q)
          );
        })
        .slice(0, 5),
      tasks: tasks
        .filter((t) => t.title.toLowerCase().includes(q) || t.key.toLowerCase().includes(q))
        .slice(0, 5),
      users: users
        .filter(
          (u) =>
            fullName(u).toLowerCase().includes(q) ||
            u.email.toLowerCase().includes(q) ||
            u.position?.toLowerCase().includes(q),
        )
        .slice(0, 5),
    };
  }, [query, routes, trips, tasks, users]);

  const total = results
    ? results.routes.length + results.trips.length + results.tasks.length + results.users.length
    : 0;

  const go = (path) => {
    setQuery('');
    setOpen(false);
    navigate(path);
  };

  const panel = (
    <>
      {query.trim().length >= 2 && (
        <div className="search-results">
          {total === 0 && <div className="search-results__empty">Ничего не найдено по запросу «{query}»</div>}

          {results?.routes.length > 0 && (
            <div className="search-group">
              <div className="search-group__label">Маршруты</div>
              {results.routes.map((r) => (
                <button key={r.id} type="button" className="search-item" onClick={() => go(`/routes/${r.id}`)}>
                  <Icon name="map" size={15} />
                  <span className="search-item__text">{r.name}</span>
                </button>
              ))}
            </div>
          )}

          {results?.trips.length > 0 && (
            <div className="search-group">
              <div className="search-group__label">Заезды</div>
              {results.trips.map((t) => {
                const route = routes.find((r) => r.id === t.routeId);
                return (
                  <button key={t.id} type="button" className="search-item" onClick={() => go(`/trips/${t.id}`)}>
                    <Icon name="tent" size={15} />
                    <span className="search-item__text">
                      <strong>{route?.name}</strong> · {formatDate(t.startDate)}
                    </span>
                    <TripStatusBadge status={t.status} size="sm" />
                  </button>
                );
              })}
            </div>
          )}

          {results?.tasks.length > 0 && (
            <div className="search-group">
              <div className="search-group__label">Задачи</div>
              {results.tasks.map((t) => (
                <button key={t.id} type="button" className="search-item" onClick={() => go('/board')}>
                  <Icon name="check-square" size={15} />
                  <span className="search-item__text">
                    <strong>{t.key}</strong> {t.title}
                  </span>
                  <StatusBadge status={t.status} size="sm" />
                </button>
              ))}
            </div>
          )}

          {results?.users.length > 0 && (
            <div className="search-group">
              <div className="search-group__label">Сотрудники</div>
              {results.users.map((u) => (
                <button key={u.id} type="button" className="search-item" onClick={() => go('/team')}>
                  <Avatar user={u} size={22} />
                  <span className="search-item__text">
                    <strong>{fullName(u)}</strong>
                    <small>{u.position}</small>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );

  if (variant === 'modal') {
    return (
      <>
        <button
          type="button"
          className="icon-btn"
          aria-label="Поиск"
          title="Поиск"
          onClick={() => setOpen(true)}
        >
          <Icon name="search" />
        </button>
        {open && (
          <Modal title="Поиск" onClose={() => setOpen(false)} size="md">
            <div className="search search--modal">
              <span className="search__icon">
                <Icon name="search" size={16} />
              </span>
              <input
                className="input search__input"
                placeholder="Маршруты, заезды, задачи, сотрудники…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                autoFocus
              />
            </div>
            {panel}
          </Modal>
        )}
      </>
    );
  }

  return (
    <div className="search">
      <span className="search__icon">
        <Icon name="search" size={16} />
      </span>
      <input
        className="input search__input"
        placeholder="Поиск: маршруты, заезды, задачи…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        aria-label="Глобальный поиск"
      />
      {open && panel}
    </div>
  );
}
