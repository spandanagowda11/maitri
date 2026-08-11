import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: '◉', end: true },
  { to: '/mood', label: 'Mood Tracker', icon: '◐' },
  { to: '/chat', label: 'Chat with Maitri', icon: '✉' },
  { to: '/journal', label: 'Journal', icon: '✎' },
  { to: '/exercises', label: 'Exercises', icon: '⟳' },
  { to: '/vitals', label: 'Vitals', icon: '♥' },
  { to: '/stress-relief', label: 'Stress Relief', icon: '☾' },
  { to: '/reflections', label: 'Reflections', icon: '✺' },
];

export default function Layout() {
  const { user, logout } = useAuth();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">✦</span>
          <div>
            <div className="brand-name">Maitri</div>
            <div className="brand-sub">Space Wellness</div>
          </div>
        </div>
        <nav className="nav">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <NavLink to="/profile" className="nav-item">
            <span className="nav-icon">✦</span>
            {user?.name || 'Profile'}
          </NavLink>
          <button className="nav-item nav-button" onClick={logout}>
            <span className="nav-icon">↩</span>
            Sign out
          </button>
        </div>
      </aside>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
