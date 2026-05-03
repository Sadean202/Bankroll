'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from '@/lib/store';

const NAV_ITEMS = [
  { href: '/', icon: 'dashboard', label: 'Dashboard' },
  { href: '/history', icon: 'history', label: 'Riwayat Taruhan' },
  { href: '/analytics', icon: 'analytics', label: 'Analitik' },
  { href: '/bankrolls', icon: 'account_balance_wallet', label: 'Bankroll' },
  { href: '/settings', icon: 'settings', label: 'Pengaturan' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { state, dispatch } = useApp();

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">B</div>
        <h1>BankrollPro</h1>
      </div>
      <nav className="sidebar-nav">
        {NAV_ITEMS.map(item => (
          <Link key={item.href} href={item.href} className={pathname === item.href ? 'active' : ''}>
            <span className="material-symbols-outlined">{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="sidebar-user" onClick={() => dispatch({ type: 'LOGOUT' })}>
          <div className="sidebar-avatar">{state.settings.username?.charAt(0) || 'U'}</div>
          <div className="sidebar-user-info">
            <div className="name">{state.settings.username}</div>
            <div className="email">{state.settings.email}</div>
          </div>
          <span className="material-symbols-outlined" style={{ color: 'var(--text-muted)', fontSize: 18 }}>logout</span>
        </div>
      </div>
    </aside>
  );
}
