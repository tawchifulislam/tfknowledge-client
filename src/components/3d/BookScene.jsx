'use client';

import { useEffect, useRef } from 'react';

// A real 3D book built from six CSS faces. No WebGL and no library: it costs almost nothing on a
// cheap phone. The book sways by itself, follows a finger or mouse, and
// pauses when it scrolls out of view.
export default function BookScene() {
  const rootRef = useRef(null);
  const tiltRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    const tilt = tiltRef.current;
    if (!root || !tilt) return;

    const visibility = new IntersectionObserver(
      ([entry]) => {
        root.dataset.visible = entry.isIntersecting ? 'true' : 'false';
      },
      { rootMargin: '120px' },
    );
    visibility.observe(root);

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduce.matches) {
      return () => visibility.disconnect();
    }

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let frame = 0;

    const tick = () => {
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;
      tilt.style.setProperty('--rx', `${(-currentY * 16).toFixed(2)}deg`);
      tilt.style.setProperty('--ry', `${(currentX * 28).toFixed(2)}deg`);
      const settled =
        Math.abs(targetX - currentX) < 0.001 && Math.abs(targetY - currentY) < 0.001;
      frame = settled ? 0 : requestAnimationFrame(tick);
    };
    const start = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const onMove = event => {
      const rect = root.getBoundingClientRect();
      targetX = (event.clientX - rect.left) / rect.width - 0.5;
      targetY = (event.clientY - rect.top) / rect.height - 0.5;
      start();
    };
    const onRest = () => {
      targetX = 0;
      targetY = 0;
      start();
    };

    root.addEventListener('pointermove', onMove, { passive: true });
    root.addEventListener('pointerleave', onRest);
    root.addEventListener('pointerup', onRest);
    root.addEventListener('pointercancel', onRest);

    return () => {
      cancelAnimationFrame(frame);
      visibility.disconnect();
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerleave', onRest);
      root.removeEventListener('pointerup', onRest);
      root.removeEventListener('pointercancel', onRest);
    };
  }, []);

  return (
    <div ref={rootRef} className="scene" data-visible="true" aria-hidden="true">
      <div className="scene-fit">
        <div ref={tiltRef} className="scene-tilt">
          <div className="scene-idle">
            <div className="scene-floor" />

            <div className="book">
              <div className="face face-front">
                <span className="font-display text-[3.4rem] leading-none">জ্ঞান</span>
                <span className="h-px w-12 bg-[#bfeadb]/50" />
                <span className="text-[0.5rem] tracking-[0.18em] text-[#bfeadb]/80">
                  THIRSTY FOR KNOWLEDGE
                </span>
              </div>
              <div className="face face-back" />
              <div className="face face-spine" />
              <div className="face face-pages" />
              <div className="face face-top" />
              <div className="face face-bottom" />
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
