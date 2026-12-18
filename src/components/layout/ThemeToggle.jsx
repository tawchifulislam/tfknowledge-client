'use client';

import { useSyncExternalStore } from 'react';
import { IconMoon, IconSun } from '@/components/shared/icons';

const subscribe = callback => {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
  return () => observer.disconnect();
};

const getSnapshot = () => document.documentElement.dataset.theme || 'light';
const getServerSnapshot = () => null;

export default function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    const root = document.documentElement;
    root.dataset.theme = next;
    root.style.colorScheme = next;
    try {
      localStorage.setItem('tfk-theme', next);
    } catch {
      // private mode: the choice just will not be remembered
    }
  };

  return (
    <button
      onClick={toggle}
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      className="icon-btn"
    >
      {theme === 'dark' ? (
        <IconSun size={22} />
      ) : theme === 'light' ? (
        <IconMoon size={22} />
      ) : (
        <span className="h-[22px] w-[22px]" />
      )}
    </button>
  );
}
