"use client";

import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import { usePathname, useRouter } from 'next/navigation';
import { Globe, Menu, X, ArrowRight } from 'lucide-react';

export default function Header() {
  const t = useTranslations('Header');
  const pathname = usePathname();
  const router = useRouter();
  
  const [menuOpen, setMenuOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);

  // Extract current locale from pathname
  const currentLocale = pathname.split('/')[1] || 'es';

  const locales = [
    { code: 'es', label: 'ESP', flag: '🇪🇸' },
    { code: 'en', label: 'GBR', flag: '🇬🇧' },
    { code: 'fr', label: 'FRA', flag: '🇫🇷' },
    { code: 'pt', label: 'POR', flag: '🇵🇹' }
  ];

  const handleLocaleChange = (localeCode: string) => {
    const segments = pathname.split('/');
    segments[1] = localeCode;
    router.push(segments.join('/'), { scroll: false });
    setLangOpen(false);
  };

  const navLinks = [
    { id: 'home', label: t('home'), href: '#home' },
    { id: 'services', label: t('services'), href: '#services' },
    { id: 'projects', label: t('projects'), href: '#projects' },
    { id: 'contact', label: t('contact'), href: '#contact' }
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-200/40 bg-white/80 backdrop-blur-md dark:border-gray-800/40 dark:bg-gray-950/80 transition-colors duration-300">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 lg:px-8">
        {/* Brand Logo (Monogram P-X) */}
        <a href="#home" className="flex items-center gap-3 group">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-900 shadow-md group-hover:scale-105 transition-transform duration-200">
            {/* Monogram P-X SVG */}
            <svg 
              viewBox="0 0 100 100" 
              className="h-7 w-7 fill-white stroke-white stroke-[2]"
            >
              {/* Rho (P) Part */}
              <path d="M 30,20 L 30,80 M 30,20 L 55,20 C 68,20 68,44 55,44 L 30,44" />
              {/* Chi (X) Part */}
              <path d="M 45,44 L 75,80 M 75,44 L 48,76" />
            </svg>
          </div>
          <span className="text-xl font-bold tracking-tight text-gray-900 dark:text-white font-sans">
            Parametrix
          </span>
        </a>

        {/* Desktop Nav links */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <a
              key={link.id}
              href={link.href}
              className="text-sm font-semibold text-gray-600 hover:text-blue-600 dark:text-gray-300 dark:hover:text-blue-400 transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Languages Selector + CTA button */}
        <div className="hidden md:flex items-center gap-4">
          {/* Language Dropdown */}
          <div className="relative">
            <button
              onClick={() => setLangOpen(!langOpen)}
              className="flex items-center gap-1.5 rounded-lg border border-gray-200 dark:border-gray-800 px-3 py-1.5 text-xs font-semibold text-gray-700 dark:text-gray-200 bg-transparent hover:bg-gray-50 dark:hover:bg-gray-900 transition-all"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{locales.find(l => l.code === currentLocale)?.flag}</span>
              <span>{locales.find(l => l.code === currentLocale)?.label}</span>
            </button>

            {langOpen && (
              <div className="absolute right-0 mt-2 w-32 origin-top-right rounded-xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-950 p-1.5 shadow-lg ring-1 ring-black/5 focus:outline-none">
                {locales.map((locale) => (
                  <button
                    key={locale.code}
                    onClick={() => handleLocaleChange(locale.code)}
                    className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium hover:bg-gray-50 dark:hover:bg-gray-900 ${
                      currentLocale === locale.code 
                        ? 'text-blue-600 bg-blue-50/50 dark:text-blue-400 dark:bg-blue-950/30' 
                        : 'text-gray-700 dark:text-gray-200'
                    }`}
                  >
                    <span>{locale.flag}</span>
                    <span>{locale.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* CTA */}
          <a
            href="#contact"
            className="inline-flex items-center justify-center gap-1 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold shadow-md hover:bg-blue-700 active:scale-95 transition-all"
          >
            <span>{t('cta')}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Mobile menu triggers */}
        <div className="flex md:hidden items-center gap-3">
          {/* Mobile Language Selector */}
          <button
            onClick={() => setLangOpen(!langOpen)}
            className="flex items-center gap-1 rounded-lg border border-gray-200 dark:border-gray-800 px-2 py-1 text-xs font-semibold text-gray-700 dark:text-gray-200"
          >
            <span>{locales.find(l => l.code === currentLocale)?.flag}</span>
            <span>{locales.find(l => l.code === currentLocale)?.label}</span>
          </button>
          
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-lg p-1.5 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-900"
          >
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Language Dropdown list */}
      {langOpen && (
        <div className="md:hidden border-t border-gray-100 dark:border-gray-900 bg-white dark:bg-gray-950 px-6 py-2 flex gap-2 overflow-x-auto">
          {locales.map((locale) => (
            <button
              key={locale.code}
              onClick={() => handleLocaleChange(locale.code)}
              className={`flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                currentLocale === locale.code
                  ? 'border-blue-500 text-blue-600 bg-blue-50/20 dark:text-blue-400 dark:bg-blue-950/20'
                  : 'border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-200'
              }`}
            >
              <span>{locale.flag}</span>
              <span>{locale.label}</span>
            </button>
          ))}
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {menuOpen && (
        <div className="md:hidden border-t border-gray-200/40 dark:border-gray-800/40 bg-white dark:bg-gray-950 px-6 py-6 flex flex-col gap-4">
          {navLinks.map((link) => (
            <a
              key={link.id}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="text-base font-bold text-gray-800 dark:text-gray-200 hover:text-blue-600 dark:hover:text-blue-400"
            >
              {link.label}
            </a>
          ))}
          <a
            href="#contact"
            onClick={() => setMenuOpen(false)}
            className="mt-2 flex items-center justify-center gap-2 w-full px-5 py-3 rounded-xl bg-blue-600 text-white font-bold text-sm shadow-md"
          >
            <span>{t('cta')}</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      )}
    </header>
  );
}
