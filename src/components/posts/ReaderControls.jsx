'use client';

import { useSyncExternalStore } from 'react';
import { Minus, Plus } from 'lucide-react';

const SIZES = ['sm', 'md', 'lg', 'xl'];

const subscribe = callback => {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-reader'],
  });
  return () => observer.disconnect();
};
const getSnapshot = () => document.documentElement.dataset.reader || 'md';
const getServerSnapshot = () => 'md';

// Text size for the article. Remembered on this device.
export default function ReaderControls() {
  const size = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const index = SIZES.indexOf(size);

  const change = step => {
    const next = SIZES[Math.min(SIZES.length - 1, Math.max(0, index + step))];
    document.documentElement.dataset.reader = next;
    try {
      localStorage.setItem('tfk-reader', next);
    } catch {
      // not remembered in private mode
    }
  };

  return (
    <div
      role="group"
      aria-label="Text size"
      className="inline-flex items-center rounded-full border border-border bg-surface"
    >
      <button
        onClick={() => change(-1)}
        disabled={index <= 0}
        aria-label="Smaller text"
        className="flex h-11 w-11 items-center justify-center rounded-full text-text-muted hover:text-text disabled:opacity-30"
      >
        <Minus size={16} />
      </button>
      <span aria-hidden="true" className="px-1 font-display text-lg text-text">
        Aa
      </span>
      <button
        onClick={() => change(1)}
        disabled={index >= SIZES.length - 1}
        aria-label="Larger text"
        className="flex h-11 w-11 items-center justify-center rounded-full text-text-muted hover:text-text disabled:opacity-30"
      >
        <Plus size={16} />
      </button>
    </div>
  );
}
