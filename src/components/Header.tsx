import { useState } from 'react';
import type { User } from 'firebase/auth';
import { LogOut, Menu, Moon, Sun, X } from 'lucide-react';
import type { AppView } from '../types/game';

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  user: User | null;
  authReady: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function Header({
  activeView,
  onNavigate,
  isDark,
  onToggleTheme,
  user,
  authReady,
  onSignIn,
  onSignOut,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { id: AppView['kind']; label: string }[] = [
    { id: 'catalog', label: 'Paket Game' },
    { id: 'forum', label: 'Forum' },
    { id: 'tips', label: 'Tips Terbaru' },
    { id: 'saved', label: 'Tersimpan' },
  ];

  const isNavActive = (id: AppView['kind']) => {
    if (id === 'catalog') return activeView.kind === 'catalog' || activeView.kind === 'game';
    return activeView.kind === id;
  };

  const handleNav = (id: AppView['kind']) => {
    setMobileMenuOpen(false);
    if (id === 'catalog') onNavigate({ kind: 'catalog' });
    else if (id === 'forum') onNavigate({ kind: 'forum' });
    else if (id === 'tips') onNavigate({ kind: 'tips' });
    else onNavigate({ kind: 'saved' });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-[#F8F9FA]/95 dark:bg-[#0B0F17]/95 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark (single text element) */}
        <button
          type="button"
          onClick={() => handleNav('catalog')}
          className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 md:hover:text-teal-700 md:dark:hover:text-teal-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded"
        >
          AtlasPedia
        </button>

        {/* Zone 2: Primary navigation links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Navigasi utama">
          {navItems.map((item) => {
            const active = isNavActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded ${
                  active
                    ? 'text-teal-700 dark:text-teal-400'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    className="absolute left-0 right-0 -bottom-[21px] h-[2px] bg-teal-700 dark:bg-teal-400"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Theme switch + primary account action */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
            title={isDark ? 'Mode terang' : 'Mode gelap'}
            className="w-10 h-10 flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {authReady && user ? (
            <div className="hidden sm:flex items-center gap-2">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300 max-w-[120px] truncate">
                {user.displayName || user.email?.split('@')[0] || 'Pemain'}
              </span>
              <button
                type="button"
                onClick={onSignOut}
                aria-label="Keluar dari akun"
                className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                Keluar
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="hidden sm:inline-flex items-center px-4 py-2 text-xs font-semibold rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            >
              Masuk
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden w-10 h-10 flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1521] px-4 py-3 space-y-1">
          {navItems.map((item) => {
            const active = isNavActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 mt-2">
            {authReady && user ? (
              <div className="flex items-center justify-between px-3 py-2">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300 truncate">
                  {user.displayName || user.email}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onSignOut();
                  }}
                  className="text-xs font-semibold text-red-600 dark:text-red-400 cursor-pointer"
                >
                  Keluar
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onSignIn();
                }}
                className="w-full py-2.5 text-sm font-semibold rounded-lg bg-teal-700 dark:bg-teal-500 text-white dark:text-slate-950 cursor-pointer"
              >
                Masuk dengan Google
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
