// How a piece of research is born here: sources feed the idea (the site's own
// mark), the idea becomes a cited article, and review publishes it.
// One 11s CSS loop. With reduced motion the finished picture is shown.

const CYCLE = 11;
// [class, start %, end %, hidden state, shown state]
const fade = ['opacity:0;translate:0 -10px', 'opacity:1;translate:0 0'];
const draw = ['opacity:0;stroke-dashoffset:1', 'opacity:1;stroke-dashoffset:0'];
const steps = [
  ['s1', 1, 7, ...fade],
  ['s2', 6, 12, ...fade],
  ['s3', 11, 17, ...fade],
  ['t1', 16, 30, ...draw],
  ['t2', 19, 30, ...draw],
  ['t3', 22, 33, ...draw],
  ['flows', 32, 38, 'opacity:0', 'opacity:1'],
  ['glow', 30, 40, 'opacity:0;scale:0.5', 'opacity:1;scale:1'],
  ['t4', 39, 45, ...draw],
  ['page', 40, 46, ...fade],
  ['l1', 46, 53, ...draw],
  ['l2', 53, 60, ...draw],
  ['l3', 60, 67, ...draw],
  ['stamp', 70, 75, 'opacity:0;scale:1.8', 'opacity:1;scale:1'],
];
const css =
  steps
    .map(
      ([n, from, to, hidden, shown]) =>
        `.rs-${n}{animation:rs-${n} ${CYCLE}s ease-in-out infinite;transform-box:fill-box;transform-origin:center}` +
        `@keyframes rs-${n}{0%,${from}%{${hidden}}${to}%,92%{${shown}}98%,100%{${hidden}}}`,
    )
    .join('') +
  '.rs-flow{animation:rs-flow 1.8s linear infinite}@keyframes rs-flow{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}' +
  '@media (prefers-reduced-motion:reduce){.rs-flow{display:none}}' +
  '.rs-logo-dark{display:none}[data-theme=dark] .rs-logo-dark{display:inline}[data-theme=dark] .rs-logo-light{display:none}';

const sources = [
  { x: 8, num: '১', name: 'প্রত্নলিপি', kind: 'মহাস্থানগড়' },
  { x: 170, num: '২', name: 'আর্কাইভ নথি', kind: 'জাতীয় আর্কাইভস' },
  { x: 332, num: '৩', name: 'মৌখিক ইতিহাস', kind: '’৭১-এর সাক্ষ্য' },
];
const threads = [
  'M78 82C78 128 165 100 222 135',
  'M240 82V122',
  'M402 82C402 128 320 100 266 135',
];
const lines = [
  { d: 'M112 346H336', x: 344, y: 347, num: '১' },
  { d: 'M112 368H312', x: 320, y: 369, num: '২' },
  { d: 'M112 390H268', x: 276, y: 391, num: '৩' },
];

const text = (color, size) => ({
  fill: `var(--color-${color})`,
  fontSize: size,
  fontFamily: 'var(--font-display)',
});
const thread = {
  fill: 'none',
  stroke: 'var(--color-accent)',
  strokeWidth: 2.5,
  strokeLinecap: 'round',
  strokeDasharray: 1,
};
const card = { fill: 'var(--color-surface)', stroke: 'var(--color-border)', strokeWidth: 1.5 };

export default function ResearchScene() {
  return (
    <svg
      viewBox="0 0 480 480"
      className="mx-auto h-auto w-full max-w-md lg:max-w-lg"
      role="img"
      aria-label="বাংলাদেশের ঐতিহাসিক উৎস থেকে সূত্রসহ পর্যালোচিত গবেষণা"
      lang="bn"
    >
      <style>{css}</style>
      <defs>
        <radialGradient id="rs-light">
          <stop offset="35%" stopColor="#ffe600" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#ffe600" stopOpacity="0" />
        </radialGradient>
      </defs>

      {sources.map((source, i) => (
        <g key={source.num} className={`rs-s${i + 1}`}>
          <rect x={source.x} y="14" width="140" height="68" rx="12" style={card} />
          <circle cx={source.x + 24} cy="38" r="12" style={{ fill: 'var(--color-accent)' }} />
          <text x={source.x + 24} y="43" textAnchor="middle" style={text('accent-ink', 15)}>
            {source.num}
          </text>
          <text x={source.x + 44} y="44" style={text('text', 15)}>
            {source.name}
          </text>
          <text x={source.x + 70} y="69" textAnchor="middle" style={text('text-muted', 12)}>
            {source.kind}
          </text>
        </g>
      ))}

      {threads.map((d, i) => (
        <path key={d} d={d} pathLength="1" className={`rs-t${i + 1}`} style={thread} />
      ))}

      <g className="rs-flows">
        {threads.map(d => (
          <path
            key={d}
            d={d}
            pathLength="1"
            className="rs-flow"
            style={{ ...thread, stroke: '#f2c200', strokeWidth: 6, strokeDasharray: '0.04 0.96' }}
          />
        ))}
      </g>

      <circle cx="245" cy="164" r="78" fill="url(#rs-light)" className="rs-glow" />
      <image className="rs-logo-light" href="/images/tfk-mark-light.svg" x="172" y="122" width="130" height="130" />
      <image className="rs-logo-dark" href="/images/tfk-mark-dark.svg" x="172" y="122" width="130" height="130" />

      <path d="M240 254V284" pathLength="1" className="rs-t4" style={thread} />

      <g className="rs-page">
        <rect x="88" y="288" width="304" height="140" rx="12" style={card} />
        <text x="112" y="322" style={text('text', 19)}>
          গবেষণা নিবন্ধ
        </text>
      </g>
      {lines.map((row, i) => (
        <g key={row.num}>
          <path d={row.d} pathLength="1" className={`rs-l${i + 1}`} style={{ ...thread, stroke: 'var(--color-text-muted)', strokeWidth: 5 }} />
          <text x={row.x} y={row.y} className={`rs-l${i + 1}`} style={text('accent', 14)}>
            [{row.num}]
          </text>
        </g>
      ))}

      <g className="rs-stamp">
        <rect x="214" y="400" width="190" height="40" rx="20" style={{ fill: 'var(--color-accent)' }} />
        <circle cx="236" cy="420" r="13" fill="#f42a41" />
        <path d="M230 420l4 4l8-9" fill="none" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        <text x="320" y="426" textAnchor="middle" style={text('accent-ink', 15)}>
          পর্যালোচনায় উত্তীর্ণ
        </text>
      </g>

      <text x="240" y="470" textAnchor="middle" style={text('text', 19)}>
        বাংলাদেশের ইতিহাস, প্রমাণের আলোয়
      </text>
    </svg>
  );
}
