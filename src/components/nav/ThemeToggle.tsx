import { MoonIcon, SunIcon } from '@heroicons/react/24/outline';
import { useEffect, useState } from 'react';
import { resolveTheme, toggleTheme, type ResolvedTheme } from '../../lib/theme';

export default function ThemeToggle() {
  const [theme, setTheme] = useState<ResolvedTheme>('light');

  useEffect(() => {
    const syncTheme = () => setTheme(resolveTheme());
    syncTheme();

    document.addEventListener('astro:after-swap', syncTheme);
    return () => {
      document.removeEventListener('astro:after-swap', syncTheme);
    };
  }, []);

  const handleToggle = () => {
    setTheme(toggleTheme());
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label="Toggle dark mode"
      aria-pressed={theme === 'dark'}
      title="Toggle dark mode"
      className="group pointer-events-auto relative inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-neutral-100 text-neutral-500 transition-colors hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:bg-surface-subtle dark:text-text-muted dark:ring-1 dark:ring-border dark:hover:text-text"
    >
      <MoonIcon aria-hidden="true" className="h-4 w-4 dark:hidden" />
      <SunIcon aria-hidden="true" className="hidden h-4 w-4 dark:block" />

      <span
        role="tooltip"
        className="pointer-events-none absolute top-full mt-2 whitespace-nowrap rounded-md bg-neutral-900 px-2 py-1 text-xs font-medium text-white opacity-0 shadow-sm transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 dark:bg-surface-elevated dark:text-text dark:ring-1 dark:ring-border"
      >
        Toggle dark mode
      </span>
    </button>
  );
}
