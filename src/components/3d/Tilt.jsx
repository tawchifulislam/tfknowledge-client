'use client';

import { useRef } from 'react';

// Tilts a card toward the mouse. Phones and tablets skip it entirely
// (touch has no hover) and get the CSS press effect instead.
export default function Tilt({ children, className = '', max = 5, index = 0 }) {
  const cardRef = useRef(null);
  const frame = useRef(0);

  const handleMove = event => {
    if (event.pointerType !== 'mouse') return;
    const { clientX, clientY } = event;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const el = cardRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const px = (clientX - rect.left) / rect.width;
      const py = (clientY - rect.top) / rect.height;
      el.style.setProperty('--ty', `${((px - 0.5) * max * 2).toFixed(2)}deg`);
      el.style.setProperty('--tx', `${((0.5 - py) * max * 2).toFixed(2)}deg`);
      el.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
      el.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
    });
  };

  const handleLeave = () => {
    cancelAnimationFrame(frame.current);
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty('--tx', '0deg');
    el.style.setProperty('--ty', '0deg');
  };

  return (
    <div
      className={`tilt-wrap reveal ${className}`}
      style={{ '--i': index }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      <div ref={cardRef} className="tilt-card rounded-2xl">
        {children}
        <span className="tilt-glare" aria-hidden="true" />
      </div>
    </div>
  );
}
