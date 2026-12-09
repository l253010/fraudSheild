import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ShieldCheck, LayoutDashboard, ArrowLeftRight, Bell, ClipboardList, Bot, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
const links = [
  ['/', 'Dashboard', LayoutDashboard], ['/transactions', 'Transactions', ArrowLeftRight],
  ['/alerts', 'Alerts', Bell], ['/investigations', 'Investigations', ClipboardList], ['/assistant', 'AI Assistant', Bot]
];
export default function Layout() {
  const { user, logout } = useAuth(); const navigate = useNavigate();
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><ShieldCheck size={27}/><span>FraudShield</span></div>
      <div className="nav-label">WORKSPACE</div>
      {links.map(([to, label, Icon]) => <NavLink key={to} to={to} end={to === '/'} className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}><Icon size={18}/>{label}</NavLink>)}
      <div className="sidebar-bottom"><div className="user-chip"><div className="avatar">{user?.name?.[0] || 'U'}</div><div><b>{user?.name || 'Investigator'}</b><small>{user?.role || 'User'}</small></div></div><button className="icon-button" title="Logout" onClick={() => { logout(); navigate('/login'); }}><LogOut size={17}/></button></div>
    </aside>
    <main className="main-area"><header className="topbar"><div><span className="eyebrow">FRAUD INTELLIGENCE PLATFORM</span><div className="top-title">Risk Operations Center</div></div><div className="live-pill"><span/> System online</div></header><div className="page-content"><Outlet/></div></main>
  </div>;
}
