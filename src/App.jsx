import { Navigate, Route, Routes, Link } from 'react-router-dom';
import { useStore } from './store/StoreContext';
import AppLayout from './components/AppLayout';
import LoginPage from './pages/LoginPage';
import HomePage from './pages/HomePage';
import BoardPage from './pages/BoardPage';
import CalendarPage from './pages/CalendarPage';
import GanttPage from './pages/GanttPage';
import TripsPage from './pages/TripsPage';
import TripPage from './pages/TripPage';
import RoutesPage from './pages/RoutesPage';
import RoutePage from './pages/RoutePage';
import ArchivePage from './pages/ArchivePage';
import TeamPage from './pages/TeamPage';
import NotificationsPage from './pages/NotificationsPage';
import SettingsPage from './pages/SettingsPage';
import AdminUsersPage from './pages/AdminUsersPage';
import EmptyState from './components/EmptyState';
import Icon from './components/Icon';

function NotFoundPage() {
  return (
    <div className="page">
      <EmptyState
        icon="compass"
        title="Маршрут не найден"
        hint="Возможно, ссылка устарела или тропа сместилась"
        action={
          <Link className="btn btn--soft" to="/">
            <Icon name="home" size={16} /> На главную
          </Link>
        }
      />
    </div>
  );
}

export default function App() {
  const { currentUser } = useStore();

  return (
    <Routes>
      <Route path="/login" element={currentUser ? <Navigate to="/" replace /> : <LoginPage />} />

      <Route element={currentUser ? <AppLayout /> : <Navigate to="/login" replace />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/board" element={<BoardPage />} />
        <Route path="/calendar" element={<CalendarPage />} />
        <Route path="/gantt" element={<GanttPage />} />
        <Route path="/trips" element={<TripsPage />} />
        <Route path="/trips/:id" element={<TripPage />} />
        <Route path="/routes" element={<RoutesPage />} />
        <Route path="/routes/:id" element={<RoutePage />} />
        <Route path="/archive" element={<ArchivePage />} />
        <Route path="/team" element={<TeamPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/admin/users" element={<AdminUsersPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
