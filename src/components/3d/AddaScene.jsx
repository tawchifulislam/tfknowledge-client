'use client';

import { useEffect, useRef } from 'react';

// A Bengali adda table: clay bhar of tea, a folded newspaper, old glasses and
// a diary. Plain SVG and CSS, no library. It tilts toward the pointer and the
// steam pauses when the scene scrolls out of view.
const fill = name => ({ fill: `var(--adda-${name})` });
const line = (name, width) => ({
  fill: 'none',
  stroke: `var(--adda-${name})`,
  strokeWidth: width,
  strokeLinecap: 'round',
});
const display = { fontFamily: 'var(--font-display)' };

export default function AddaScene() {
  const rootRef = useRef(null);
  const tiltRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    const tilt = tiltRef.current;
    if (!root || !tilt) return;

    const visibility = new IntersectionObserver(([entry]) => {
      root.dataset.visible = entry.isIntersecting ? 'true' : 'false';
    });
    visibility.observe(root);

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const setTilt = (x, y) => {
      tilt.style.setProperty('--rx', `${(-y * 10).toFixed(2)}deg`);
      tilt.style.setProperty('--ry', `${(x * 14).toFixed(2)}deg`);
    };
    const onMove = event => {
      if (reduce) return;
      const rect = root.getBoundingClientRect();
      setTilt(
        (event.clientX - rect.left) / rect.width - 0.5,
        (event.clientY - rect.top) / rect.height - 0.5,
      );
    };
    const onRest = () => setTilt(0, 0);

    tilt.style.transition = 'transform 0.25s ease-out';
    root.addEventListener('pointermove', onMove, { passive: true });
    root.addEventListener('pointerleave', onRest);
    root.addEventListener('pointercancel', onRest);

    return () => {
      visibility.disconnect();
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerleave', onRest);
      root.removeEventListener('pointercancel', onRest);
    };
  }, []);

  return (
    <div ref={rootRef} className="scene" data-visible="true" aria-hidden="true">
      <div className="scene-glow" />
      <div ref={tiltRef} className="scene-tilt">
        <svg className="scene-art" viewBox="0 0 480 400">
          <ellipse cx="240" cy="335" rx="215" ry="38" fill="#000" opacity="0.1" />

          {/* diary */}
          <g transform="translate(262 62) rotate(11)">
            <rect x="8" y="8" width="150" height="205" rx="8" style={fill('paper-2')} />
            <rect width="150" height="205" rx="8" style={fill('cover')} />
            <rect width="18" height="205" rx="6" style={fill('cover-2')} />
            <rect x="42" y="34" width="84" height="40" rx="4" style={fill('paper')} />
            <text x="84" y="61" textAnchor="middle" fontSize="20" lang="bn" style={{ ...display, ...fill('ink') }}>
              দিনলিপি
            </text>
            <path d="M128 0V205" style={line('cover-2', 7)} />
            <path d="M58 205v34l8-9 8 9v-34z" style={fill('brass')} />
          </g>

          {/* folded newspaper */}
          <g transform="translate(36 118) rotate(-9)">
            <rect x="6" y="10" width="252" height="190" rx="3" style={fill('paper-2')} />
            <rect width="252" height="190" rx="3" style={fill('paper')} />
            <text x="126" y="36" textAnchor="middle" fontSize="28" lang="bn" style={{ ...display, ...fill('ink') }}>
              সাহিত্য সংবাদ
            </text>
            <path d="M14 48H238M14 53H238" style={line('ink', 1.2)} />
            <text x="14" y="73" fontSize="15" lang="bn" style={{ ...display, ...fill('ink') }}>
              ইতিহাস ও জ্ঞান
            </text>
            <rect x="136" y="64" width="102" height="62" style={fill('paper-2')} />
            <g style={line('ink', 2)} opacity="0.4" strokeDasharray="22 4 9 4 16 4">
              <path d="M14 86H122M14 97H122M14 108H122M14 119H122M14 140H122M14 151H122M14 162H122M14 173H122M136 140H238M136 151H238M136 162H238M136 173H238" />
            </g>
            <path d="M0 132H252" style={line('paper-2', 3)} />
          </g>

          {/* vintage glasses */}
          <g transform="translate(70 290) rotate(-6)">
            <path d="M2 24Q18 -28 92 -20M142 22Q168 -22 214 -6" style={line('brass', 4)} />
            <circle cx="34" cy="30" r="32" fill="#fff" fillOpacity="0.18" style={{ stroke: 'var(--adda-brass)', strokeWidth: 5 }} />
            <circle cx="110" cy="30" r="32" fill="#fff" fillOpacity="0.18" style={{ stroke: 'var(--adda-brass)', strokeWidth: 5 }} />
            <path d="M66 24q6 -12 12 0" style={line('brass', 4)} />
            <path d="M18 18q8 -10 18 -10M94 18q8 -10 18 -10" stroke="#fff" strokeWidth="3" fill="none" opacity="0.7" />
          </g>

          {/* steam */}
          <path className="steam" d="M326 236c-18-22 16-36-2-62s4-34 4-44" />
          <path className="steam" style={{ animationDelay: '-1.4s' }} d="M350 232c-16-20 18-34 2-58s10-32 2-48" />
          <path className="steam" style={{ animationDelay: '-2.8s' }} d="M374 236c-14-18 14-30 0-52s6-26 2-36" />

          {/* clay bhar */}
          <ellipse cx="352" cy="352" rx="56" ry="11" fill="#000" opacity="0.22" />
          <path d="M305 250L399 250L381 344Q352 362 323 344Z" style={fill('clay')} />
          <path d="M377 252L399 250L381 344Q372 350 362 352Z" style={fill('clay-2')} />
          <path d="M312 278Q352 290 392 278M318 312Q352 323 386 312" style={line('clay-2', 3)} />
          <ellipse cx="352" cy="250" rx="47" ry="13" style={fill('clay-2')} />
          <ellipse cx="352" cy="252" rx="39" ry="9" style={fill('tea')} />
          <ellipse cx="352" cy="250" rx="47" ry="13" style={line('clay', 4)} />
        </svg>
      </div>
    </div>
  );
}
