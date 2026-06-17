import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';

export const AdminLayout = () => (
  <div className="min-h-screen bg-surface">
    <Sidebar />
    <main className="pl-64">
      <div className="mx-auto max-w-7xl px-6 py-8">
        <Outlet />
      </div>
    </main>
  </div>
);
