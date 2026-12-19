'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

// A thin bar that starts the moment a link is tapped, so a slow connection
// never feels like the tap was ignored. It stops by itself when the new page
// arrives (the pathname changes), so no timer has to guess when that is.
export default function NavProgress() {
  const pathname = usePathname();
  const [from, setFrom] = useState(null);

  useEffect(() => {
    let timer = 0;

    const onClick = event => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const link = event.target.closest?.('a[href]');
      if (!link || link.target === '_blank' || link.hasAttribute('download')) return;

      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return;

      setFrom(window.location.pathname);
      // if the navigation never completes, do not leave the bar running
      clearTimeout(timer);
      timer = setTimeout(() => setFrom(null), 12000);
    };

    document.addEventListener('click', onClick, true);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('click', onClick, true);
    };
  }, []);

  if (from === null || from !== pathname) return null;
  return <div className="nav-progress" aria-hidden="true" />;
}
