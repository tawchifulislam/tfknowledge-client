'use client';

import { useEffect, useState } from 'react';
import { IconUp } from '@/components/shared/icons';

// Desktop only. Appears deep in an article once the reader scrolls back up.
export default function BackToTop() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    let frame = 0;
    let lastY = window.scrollY;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      // ignore tiny movements so the button does not flicker
      if (Math.abs(y - lastY) < 8) return;
      setShow(y < lastY && y > window.innerHeight * 2);
      lastY = y;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Back to top"
      tabIndex={show ? 0 : -1}
      data-show={show}
      className="to-top max-sm:hidden btn-primary fixed bottom-[calc(6.25rem+env(safe-area-inset-bottom))] right-4 z-30 flex h-12 w-12 items-center justify-center rounded-full sm:bottom-8 sm:right-8"
    >
      <IconUp size={22} />
    </button>
  );
}
