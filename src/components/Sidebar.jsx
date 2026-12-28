import { NavLink } from 'react-router-dom';
import { useStore } from '../store/StoreContext';
import Avatar from './Avatar';
import Icon from './Icon';
import { BrandWordmark } from './Logo';
import { roleLabel } from '../utils/constants';
import { fullName } from '../utils/helpers';

const NAV_ITEMS = [
  { to: '/', label: 'Главная', icon: 'home', end: true },
  { to: '/board', label: 'Доска задач', icon: 'columns' },
  { to: '/calendar', label: 'Сезон', icon: 'calendar' },
  { to: '/gantt', label: 'Маршрут', icon: 'route' },
  { to: '/trips', label: 'Заезды', icon: 'tent' },
  { to: '/routes', label: 'Маршруты', icon: 'map' },
  { to: '/archive', label: 'Архив', icon: 'archive' },
  { to: '/team', label: 'Команда', icon: 'users' },
  { to: '/notifications', label: 'Уведомления', icon: 'bell', badge: true },
  { to: '/settings', label: 'Настройки', icon: 'settings' },
];

// Боковое меню. На компьютере — постоянное, на смартфоне — выдвижное.
export default function Sidebar({ open, onClose }) {
  const { currentUser, unreadCount, logout } = useStore();

  return (
    <aside className={`sidebar ${open ? 'is-open' : ''}`}>
      <div className="sidebar__brand">
        <BrandWordmark size={34} compact />
        <button type="button" className="icon-btn sidebar__close" onClick={onClose} aria-label="Закрыть меню">
          <Icon name="x" />
        </button>
      </div>

      <nav className="sidebar__nav">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
            onClick={onClose}
          >
            <Icon name={item.icon} size={18} />
            <span>{item.label}</span>
            {item.badge && unreadCount > 0 && <span className="nav-link__badge">{unreadCount}</span>}
          </NavLink>
        ))}

        {currentUser?.role === 'admin' && (
          <>
            <div className="sidebar__divider">Администрирование</div>
            <NavLink
              to="/admin/users"
              className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
              onClick={onClose}
            >
              <Icon name="shield" size={18} />
              <span>Сотрудники</span>
            </NavLink>
          </>
        )}
      </nav>

      <div className="sidebar__footer">
        <div className="sidebar__user">
          <Avatar user={currentUser} size={36} />
          <div className="sidebar__user-info">
            <span className="sidebar__user-name">{fullName(currentUser)}</span>
            <span className="sidebar__user-role">{roleLabel(currentUser?.role)}</span>
          </div>
        </div>
        <button type="button" className="icon-btn" title="Выйти" aria-label="Выйти из аккаунта" onClick={logout}>
          <Icon name="log-out" size={18} />
        </button>
      </div>
    </aside>
  );
}
