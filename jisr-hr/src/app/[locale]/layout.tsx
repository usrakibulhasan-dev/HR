import { ReactNode } from 'react';
import { NextIntlClientProvider, useTranslations, useLocale } from 'next-intl';
import { Providers } from '../providers';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Toaster } from './components/Toaster';
import './globals.css';

export const metadata = {
  title: 'Jisr HR - Saudi HR & Payroll Platform',
  description: 'Complete HR & Payroll solution for Saudi Arabia with full regulatory compliance',
};

interface LayoutProps {
  children: ReactNode;
  params: Promise<{ locale: 'en' | 'ar' }>;
}

export default async function LocaleLayout({ children, params }: LayoutProps) {
  const { locale } = await params;
  const messages = (await import(`../../messages/${locale}.json`)).default;

  return (
    <html lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Noto+Sans+Arabic:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-screen bg-slate-50 dark:bg-slate-950 antialiased">
        <Providers messages={messages} locale={locale}>
          <NextIntlClientProvider messages={messages} locale={locale}>
            <div className="flex h-screen overflow-hidden">
              <Sidebar />
              <div className="flex-1 flex flex-col overflow-hidden">
                <Header />
                <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
                  {children}
                </main>
              </div>
            </div>
            <Toaster />
          </NextIntlClientProvider>
        </Providers>
      </body>
    </html>
  );
}