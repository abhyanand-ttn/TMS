import { Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import DashboardPage from '../pages/DashboardPage';
import TicketListPage from '../pages/TicketListPage';
import CreateTicketPage from '../pages/CreateTicketPage';
import TicketDetailPage from '../pages/TicketDetailPage';
import EditTicketPage from '../pages/EditTicketPage';
import SettingsPage from '../pages/SettingsPage';
import NotFoundPage from '../pages/NotFoundPage';

const AppRoutes = () => (
  <Routes>
    <Route element={<AppLayout />}>
      <Route index element={<DashboardPage />} />
      <Route path="tickets" element={<TicketListPage />} />
      <Route path="tickets/new" element={<CreateTicketPage />} />
      <Route path="tickets/:id" element={<TicketDetailPage />} />
      <Route path="tickets/:id/edit" element={<EditTicketPage />} />
      <Route path="settings" element={<SettingsPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

export default AppRoutes;
