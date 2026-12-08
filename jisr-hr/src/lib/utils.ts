import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, locale: 'en' | 'ar' = 'en'): string {
  return new Intl.NumberFormat(locale === 'ar' ? 'ar-SA' : 'en-US', {
    style: 'currency',
    currency: 'SAR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(date: Date | string, locale: 'en' | 'ar' = 'en'): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-SA' : 'en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(d);
}

export function formatDateTime(date: Date | string, locale: 'en' | 'ar' = 'en'): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-SA' : 'en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

export function getInitials(nameEn: string, nameAr?: string): string {
  if (nameAr) {
    const parts = nameAr.split(' ');
    return parts.map(p => p[0]).join('').slice(0, 2);
  }
  const parts = nameEn.split(' ');
  return parts.map(p => p[0]).join('').slice(0, 2).toUpperCase();
}

export function calculateAge(dateOfBirth: Date | string): number {
  const today = new Date();
  const birth = typeof dateOfBirth === 'string' ? new Date(dateOfBirth) : dateOfBirth;
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

export function daysUntil(date: Date | string): number {
  const target = typeof date === 'string' ? new Date(date) : date;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffTime = target.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

export function getExpiryStatus(expiryDate: Date | string): 'expired' | 'expiring_soon' | 'expiring_later' | 'valid' {
  const days = daysUntil(expiryDate);
  if (days < 0) return 'expired';
  if (days <= 30) return 'expiring_soon';
  if (days <= 60) return 'expiring_later';
  return 'valid';
}

export function getExpiryStatusLabel(status: ReturnType<typeof getExpiryStatus>, locale: 'en' | 'ar'): string {
  const labels = {
    en: {
      expired: 'Expired',
      expiring_soon: 'Expiring Soon (<30 days)',
      expiring_later: 'Expiring (<60 days)',
      valid: 'Valid',
    },
    ar: {
      expired: 'منتهية الصلاحية',
      expiring_soon: 'تنتهي قريباً (<30 يوم)',
      expiring_later: 'تنتهي خلال 60 يوم',
      valid: 'صالحة',
    },
  };
  return labels[locale][status];
}

export function getExpiryStatusColor(status: ReturnType<typeof getExpiryStatus>): string {
  switch (status) {
    case 'expired': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
    case 'expiring_soon': return 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400';
    case 'expiring_later': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
    case 'valid': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
  }
}