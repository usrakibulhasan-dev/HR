'use client';

import { ReactNode } from 'react';
import { NextIntlClientProvider } from 'next-intl';
import { createContext, useContext, useState, useEffect } from 'react';

interface LocaleContextType {
  locale: 'en' | 'ar';
  setLocale: (locale: 'en' | 'ar') => void;
}

const LocaleContext = createContext<LocaleContextType | undefined>(undefined);

export function useLocaleContext() {
  const context = useContext(LocaleContext);
  if (!context) {
    throw new Error('useLocaleContext must be used within a LocaleProvider');
  }
  return context;
}

export function Providers({ children, messages, locale }: { children: ReactNode; messages: any; locale: 'en' | 'ar' }) {
  const [mounted, setMounted] = useState(false);
  const [currentLocale, setCurrentLocale] = useState<'en' | 'ar'>(locale);

  useEffect(() => {
    setMounted(true);
    setCurrentLocale(locale);
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = locale;
  }, [locale]);

  if (!mounted) {
    return null;
  }

  return (
    <LocaleContext.Provider value={{ locale: currentLocale, setLocale: setCurrentLocale }}>
      <NextIntlClientProvider messages={messages} locale={currentLocale}>
        {children}
      </NextIntlClientProvider>
    </LocaleContext.Provider>
  );
}