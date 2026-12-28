import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/StoreContext';
import Avatar from './Avatar';
import Icon from './Icon';
import { RoleBadge } from './Badges';
import { useClickOutside } from '../utils/hooks';
import { fullName } from '../utils/helpers';

const THEMES = [
  { id: 'light', label: 'Светлая', icon: 'sun' },
  { id: 'dark', label: 'Тёмная', icon: 'moon' },
  { id: 'nature', label: 'Природная', icon: 'leaf' },
];

// Меню пользователя: профиль, тема (светлая/тёмная/природная), выход
export default function UserMenu() {
  const { currentUser, logout, db, setTheme } = useStore();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useClickOutside(() => setOpen(false), open);

  const theme = db.settings?.theme || 'light';
  const nextTheme = THEMES[(THEMES.findIndex((t) => t.id === theme) + 1) % THEMES.length];

  const closeAnd = (fn) => {
    setOpen(false);
    fn();
  };

  return (
    <div className="dropdown" ref={ref}>
      <button
        type="button"
        className="user-menu-btn"
        onClick={() => setOpen((v) => !v)}
        aria-label="Меню пользователя"
      >
        <Avatar user={currentUser} size={32} />
        <span className="user-menu-btn__name">{currentUser?.firstName}</span>
        <Icon name="chevron-down" size={15} />
      </button>

      {open && (
        <div className="dropdown__panel dropdown__panel--right">
          <div className="dropdown__user">
            <Avatar user={currentUser} size={40} />
            <div>
              <strong>{fullName(currentUser)}</strong>
              <small>{currentUser?.email}</small>
            </div>
            <RoleBadge role={currentUser?.role} size="sm" />
          </div>

          <button
            type="button"
            className="dropdown__item"
            onClick={() => closeAnd(() => navigate('/settings'))}
          >
            <Icon name="settings" size={16} /> Настройки
          </button>

          <button
            type="button"
            className="dropdown__item"
            onClick={() => closeAnd(() => setTheme(nextTheme.id))}
          >
            <Icon name={nextTheme.icon} size={16} />
            Тема: {nextTheme.label}
          </button>

          <div className="dropdown__separator" />

          <button type="button" className="dropdown__item dropdown__item--danger" onClick={() => closeAnd(logout)}>
            <Icon name="log-out" size={16} /> Выйти
          </button>
        </div>
      )}
    </div>
  );
}
