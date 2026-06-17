import { NavLink, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  ClipboardList,
  Fingerprint,
  LayoutDashboard,
  LogOut,
  ScrollText,
  Users,
  Vote,
} from 'lucide-react';
import clsx from 'clsx';
import { useAuth } from '../../contexts/AuthContext';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/elections', label: 'Elections', icon: Vote },
  { to: '/voters', label: 'Voters', icon: Users },
  { to: '/results', label: 'Results', icon: BarChart3 },
  { to: '/audit', label: 'Audit Logs', icon: ScrollText },
  { to: '/kiosk', label: 'Kiosk Simulation', icon: Fingerprint },
];

export const Sidebar = () => {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="fixed inset-y-0 left-0 z-30 flex w-64 flex-col bg-sidebar text-white">
      <div className="flex h-16 items-center gap-3 border-b border-white/10 px-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-600">
          <Vote className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-sm font-bold tracking-wide">E-VOTE</h1>
          <p className="text-xs text-slate-400">Admin Portal</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4 scrollbar-thin">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary-600 text-white'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              )
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="mb-3 rounded-lg bg-white/5 px-3 py-2">
          <p className="truncate text-sm font-medium">{admin?.fullName || admin?.username}</p>
          <p className="truncate text-xs text-slate-400 capitalize">{admin?.role}</p>
        </div>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </aside>
  );
};
