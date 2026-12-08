'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import {
  LayoutDashboard,
  Users,
  Clock,
  Calendar,
  DollarSign,
  ShieldCheck,
  Settings,
  ChevronLeft,
  ChevronRight,
  Building2,
  Briefcase,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navigation = [
  { name: 'dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'employees', href: '/employees', icon: Users },
  { name: 'attendance', href: '/attendance', icon: Clock },
  { name: 'leaves', href: '/leaves', icon: Calendar },
  { name: 'payroll', href: '/payroll', icon: DollarSign },
  { name: 'compliance', href: '/compliance', icon: ShieldCheck },
  { name: 'settings', href: '/settings', icon: Settings },
] as const;

export function Sidebar() {
  const pathname = usePathname();
  const t = useTranslations('navigation');
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 z-40 h-screen border-r border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 transition-all duration-300 flex flex-col',
        collapsed ? 'w-16' : 'w-64'
      )}
      style={{ left: '0', right: 'auto' }}
    >
      {/* Logo */}
      <div className="flex h-16 items-center justify-between px-4 border-b border-slate-200 dark:border-slate-700">
        <Link href="/dashboard" className="flex items-center gap-2" aria-label="Jisr HR">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-jisr-primary text-white">
            <Building2 className="h-5 w-5" />
          </div>
          {!collapsed && (
            <span className="text-xl font-bold text-jisr-primary">Jisr HR</span>
          )}
        </Link>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-4 space-y-1" role="navigation" aria-label="Main navigation">
        {navigation.map((item) => {
          const isActive = pathname === `/${item.name}` || pathname.startsWith(`/${item.name}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-jisr-primary/10 text-jisr-primary dark:bg-jisr-primary/20'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              )}
              title={collapsed ? t(item.name) : undefined}
            >
              <Icon className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
              {!collapsed && <span>{t(item.name)}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-700">
        {!collapsed && (
          <div className="text-xs text-center text-slate-500 dark:text-slate-400">
            Jisr HR v1.0.0
          </div>
        )}
      </div>
    </aside>
  );
}