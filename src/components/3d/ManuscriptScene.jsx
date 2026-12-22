'use client';

import { useEffect, useRef } from 'react';

// Three palm-leaf manuscript pages (পুঁথির পাতা) bound by one cord, fanned out
// like a manuscript being opened. Each leaf carries one of the site's themes.
// It is plain CSS 3D, no WebGL and no library, so it stays light on a cheap
// phone. It sways by itself, follows a finger or a mouse, and pauses when it
// scrolls out of view.
const leaves = [
  { word: 'সাহিত্য', angle: '-21deg', z: '0px', shade: 'back' },
  { word: 'ইতিহাস', angle: '0deg', z: '16px', shade: 'mid' },
  { word: 'গবেষণা', angle: '21deg', z: '32px', shade: 'front' },
];

export default function ManuscriptScene() {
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
      tilt.style.setProperty('--ry', `${(currentX * 24).toFixed(2)}deg`);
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
      <div className="scene-glow" />
      <div className="scene-fit">
        <div ref={tiltRef} className="scene-tilt">
          <div className="scene-idle">
            <div className="scene-floor" />
            <div className="fan">
              {leaves.map(leaf => (
                <div
                  key={leaf.word}
                  className="leaf"
                  data-shade={leaf.shade}
                  style={{ '--a': leaf.angle, '--z': leaf.z }}
                >
                  <span className="leaf-word" lang="bn">
                    {leaf.word}
                  </span>
                </div>
              ))}
              <div className="cord">
                <span className="cord-ring" />
                <span className="cord-tassel" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
