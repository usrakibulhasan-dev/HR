'use client';

import { useState, useRef, useEffect } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Search,
  Bell,
  Globe,
  User,
  LogOut,
  ChevronDown,
  Building,
  Shield,
  AlertTriangle,
  Menu,
  X,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

const branches = [
  { id: 'branch-riyadh-hq', name: 'Riyadh Headquarters', nameAr: 'المقر الرئيسي - الرياض' },
  { id: 'branch-jeddah-plant', name: 'Jeddah Manufacturing Plant', nameAr: 'مصنع جدة' },
  { id: 'branch-dammam-branch', name: 'Dammam Sales Branch', nameAr: 'فرع الدمام للمبيعات' },
];

const roles = [
  { id: 'hr_admin', name: 'HR Admin', nameAr: 'مسؤول موارد بشرية' },
  { id: 'manager', name: 'Manager', nameAr: 'مدير' },
  { id: 'employee', name: 'Employee Self-Service', nameAr: 'خدمة ذاتية للموظف' },
];

const notifications = [
  {
    id: '1',
    title: 'Iqama Expiring Soon',
    titleAr: 'إقامة منتهية الصلاحية قريباً',
    message: 'Abdul Rahman (EMP-012) - Iqama expires 2024-12-20',
    messageAr: 'عبدالرحمن (EMP-012) - الإقامة تنتهي 2024-12-20',
    severity: 'critical',
    time: '5 min ago',
    read: false,
  },
  {
    id: '2',
    title: 'Passport Expiring',
    titleAr: 'جواز سفر منتهي الصلاحية',
    message: 'Khalid Al-Mutairi (EMP-005) - Passport expires 2026-09-30',
    messageAr: 'خالد المطيري (EMP-005) - جواز السفر ينتهي 2026-09-30',
    severity: 'warning',
    time: '2 hours ago',
    read: false,
  },
  {
    id: '3',
    title: 'Probation Ending',
    titleAr: 'انتهاء فترة التجربة',
    message: 'Aisha Al-Harbi (EMP-011) - Probation ends 2025-01-01',
    messageAr: 'عائشة الحربي (EMP-011) - فترة التجربة تنتهي 2025-01-01',
    severity: 'info',
    time: '1 day ago',
    read: true,
  },
];

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations('common');
  const tNav = useTranslations('navigation');

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBranch, setSelectedBranch] = useState('branch-riyadh-hq');
  const [selectedRole, setSelectedRole] = useState('hr_admin');
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  const currentBranch = branches.find(b => b.id === selectedBranch);
  const currentRole = roles.find(r => r.id === selectedRole);

  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        // Keep search open for UX
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLanguageChange = (newLocale: 'en' | 'ar') => {
    document.cookie = `locale=${newLocale}; path=/; max-age=31536000`;
    const newPathname = pathname.replace(`/${locale}/`, `/${newLocale}/`);
    router.push(newPathname);
    router.refresh();
  };

  const handleBranchChange = (branchId: string) => {
    setSelectedBranch(branchId);
  };

  const handleRoleChange = (roleId: string) => {
    setSelectedRole(roleId);
  };

  const formatBranchName = (branch: typeof branches[0]) => {
    return locale === 'ar' ? branch.nameAr : branch.name;
  };

  const formatRoleName = (role: typeof roles[0]) => {
    return locale === 'ar' ? role.nameAr : role.name;
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm px-4 md:px-6">
      {/* Mobile menu button */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="md:hidden flex h-10 w-10 items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        aria-label="Toggle menu"
      >
        {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {/* Global Search */}
      <div className="relative flex-1 max-w-xl hidden sm:block">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
        <Input
          ref={searchRef}
          type="search"
          placeholder={t('search')}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 h-10 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 focus:border-jisr-primary focus:ring-jisr-primary"
          aria-label={t('search')}
        />
      </div>

      {/* Branch Switcher */}
      <div className="hidden md:flex items-center gap-2">
        <Building className="h-4 w-4 text-slate-400" aria-hidden="true" />
        <Select value={selectedBranch} onValueChange={handleBranchChange}>
          <SelectTrigger className="w-48 h-10 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700">
            <SelectValue placeholder={tNav.dashboard} />
          </SelectTrigger>
          <SelectContent>
            {branches.map((branch) => (
              <SelectItem key={branch.id} value={branch.id}>
                {formatBranchName(branch)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Role Switcher */}
      <div className="hidden lg:flex items-center gap-2">
        <Shield className="h-4 w-4 text-slate-400" aria-hidden="true" />
        <Select value={selectedRole} onValueChange={handleRoleChange}>
          <SelectTrigger className="w-44 h-10 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700">
            <SelectValue placeholder={tNav.dashboard} />
          </SelectTrigger>
          <SelectContent>
            {roles.map((role) => (
              <SelectItem key={role.id} value={role.id}>
                {formatRoleName(role)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 ml-auto">
        {/* Language Toggle */}
        <div className="hidden sm:flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
          <button
            onClick={() => handleLanguageChange('en')}
            className={cn(
              'px-3 py-1.5 rounded-md text-sm font-medium transition-colors',
              locale === 'en'
                ? 'bg-white dark:bg-slate-700 text-jisr-primary shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            )}
          >
            EN
          </button>
          <button
            onClick={() => handleLanguageChange('ar')}
            className={cn(
              'px-3 py-1.5 rounded-md text-sm font-medium transition-colors',
              locale === 'ar'
                ? 'bg-white dark:bg-slate-700 text-jisr-primary shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            )}
          >
            عربي
          </button>
        </div>

        {/* Notifications */}
        <DropdownMenu open={notificationsOpen} onOpenChange={setNotificationsOpen}>
          <DropdownMenuTrigger asChild>
            <button className={cn(
              'relative flex h-10 w-10 items-center justify-center rounded-lg transition-colors',
              notificationsOpen
                ? 'bg-jisr-primary/10 text-jisr-primary'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            )} aria-label="Notifications">
              <Bell className="h-5 w-5" aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-white text-xs font-medium">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80 p-0">
            <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <h3 className="font-semibold">{t('notifications')}</h3>
              {unreadCount > 0 && (
                <button className="text-sm text-jisr-primary hover:underline">Mark all read</button>
              )}
            </div>
            <div className="max-h-96 overflow-y-auto">
              {notifications.map((notification) => (
                <DropdownMenuItem
                  key={notification.id}
                  className={cn(
                    'p-4 hover:bg-slate-50 dark:hover:bg-slate-800',
                    !notification.read && 'bg-blue-50/50 dark:bg-blue-900/20'
                  )}
                  onSelect={() => {}}
                  inset
                >
                  <div className="flex items-start gap-3">
                    <div className={cn(
                      'flex h-8 w-8 items-center justify-center rounded-lg flex-shrink-0',
                      notification.severity === 'critical' && 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400',
                      notification.severity === 'warning' && 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400',
                      notification.severity === 'info' && 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
                    )}>
                      <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={cn('font-medium text-sm', !notification.read && 'font-semibold')}>
                        {locale === 'ar' ? notification.titleAr : notification.title}
                      </p>
                      <p className="text-sm text-slate-500 dark:text-slate-400 truncate">
                        {locale === 'ar' ? notification.messageAr : notification.message}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">{notification.time}</p>
                    </div>
                  </div>
                </DropdownMenuItem>
              ))}
            </div>
            {notifications.length === 0 && (
              <div className="p-4 text-center text-slate-500 dark:text-slate-400">
                No notifications
              </div>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User Menu */}
        <DropdownMenu open={userMenuOpen} onOpenChange={setUserMenuOpen}>
          <DropdownMenuTrigger asChild>
            <button className="flex h-10 w-10 items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors" aria-label="User menu">
              <User className="h-5 w-5 text-slate-600 dark:text-slate-300" aria-hidden="true" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="font-semibold">Abdullah Al-Saud</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/employees/EMP-001" className="w-full">
                Profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/settings" className="w-full">
                Settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => {}} className="text-red-600">
              <LogOut className="mr-2 h-4 w-4" aria-hidden="true" />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}