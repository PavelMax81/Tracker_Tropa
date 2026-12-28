import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import ConfirmDialog from './ConfirmDialog';
import SOSButton from './SOSButton';

// Каркас приложения после авторизации: боковое меню + верхняя панель + контент
export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  // Закрытие мобильного меню при переходе
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  // Прокрутка контента к началу при смене страницы
  useEffect(() => {
    document.querySelector('.app__content')?.scrollTo?.(0, 0);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div className="app">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      {sidebarOpen && (
        <div className="sidebar-backdrop" onClick={() => setSidebarOpen(false)} aria-hidden="true" />
      )}

      <div className="app__main">
        <Topbar onMenuClick={() => setSidebarOpen(true)} />
        <main className="app__content">
          <Outlet />
        </main>
      </div>

      <SOSButton />
      <ConfirmDialog />
    </div>
  );
}
