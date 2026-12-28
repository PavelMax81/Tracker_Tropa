import { useEffect, useState } from 'react';
import GlobalSearch from './GlobalSearch';
import NotificationsBell from './NotificationsBell';
import UserMenu from './UserMenu';
import Icon from './Icon';
import { BrandWordmark } from './Logo';

// Индикатор синхронизации: офлайн-устойчивость (ТЗ 3.4).
// Показывает состояние сети явно — данные хранятся локально.
function SyncStatus() {
  const [online, setOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine));

  useEffect(() => {
    const goOnline = () => setOnline(true);
    const goOffline = () => setOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  if (online) {
    return (
      <span className="sync-status sync-status--on" title="Все изменения сохранены локально">
        <Icon name="wifi" size={14} />
        <span className="sync-status__text">Синхронизировано</span>
      </span>
    );
  }

  return (
    <span className="sync-status sync-status--off" role="status" title="Нет сети — данные сохраняются локально">
      <Icon name="wifi-off" size={14} />
      <span className="sync-status__text">Офлайн</span>
    </span>
  );
}

// Верхняя панель: меню (смартфон), поиск, статус сети, уведомления, пользователь
export default function Topbar({ onMenuClick }) {
  return (
    <header className="topbar">
      <button
        type="button"
        className="icon-btn topbar__burger"
        onClick={onMenuClick}
        aria-label="Открыть меню"
      >
        <Icon name="menu" />
      </button>

      <div className="topbar__brand">
        <BrandWordmark size={30} compact />
      </div>

      <div className="topbar__search">
        <GlobalSearch variant="inline" />
      </div>

      <div className="topbar__actions">
        <SyncStatus />
        <span className="topbar__search-mobile">
          <GlobalSearch variant="modal" />
        </span>
        <NotificationsBell />
        <UserMenu />
      </div>
    </header>
  );
}
