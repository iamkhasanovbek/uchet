'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { useStore } from '@/lib/store';

export function Shell({ children }: { children: ReactNode }) {
  const { t } = useStore();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const items = [
    { href: '/', label: t.nav_dashboard }, { href: '/transactions', label: t.nav_transactions },
    { href: '/reports', label: t.nav_reports }, { href: '/loans', label: t.nav_loans }, { href: '/ai', label: t.nav_ai }, { href: '/settings', label: t.nav_settings },
  ];
  return (
    <div className="shell">
      <div className="topbar">
        <strong>{t.app}</strong>
        <button className="btn" aria-expanded={open} onClick={() => setOpen(!open)}>{t.menu}</button>
      </div>
      <aside className={`sidebar${open ? ' open' : ''}`}>
        <div className="brand">{t.app}<small>{t.tagline}</small></div>
        <nav className="nav" aria-label="main">
          {items.map((i) => (
            <Link key={i.href} href={i.href} aria-current={path === i.href ? 'page' : undefined} onClick={() => setOpen(false)}>{i.label}</Link>
          ))}
        </nav>
      </aside>
      <main className="main">{children}</main>
    </div>
  );
}
