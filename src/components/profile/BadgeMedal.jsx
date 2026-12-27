import {
  IconCompass,
  IconBooks,
  IconCrown,
  IconWaves,
  IconScroll,
  IconFeather,
  IconLock,
} from '@/components/shared/icons';

const ICONS = {
  compass: IconCompass,
  books: IconBooks,
  crown: IconCrown,
  waves: IconWaves,
  scroll: IconScroll,
  feather: IconFeather,
};

// The highest badge earned in each track (reading, writing). These are the
// ones shown next to a name.
export const topBadges = (earned = []) =>
  ['reader', 'writer']
    .map(kind => earned.filter(b => b.kind === kind).at(-1))
    .filter(Boolean);

// An embossed medal. Locked badges are faded with a small lock.
export default function BadgeMedal({ badge, size = 76 }) {
  const Icon = ICONS[badge.icon] || IconCompass;

  return (
    <span
      className="medal"
      data-tone={badge.tone}
      data-earned={badge.earned !== false}
      style={{ '--s': `${size}px` }}
    >
      <Icon size={Math.round(size * 0.5)} weight="duotone" />
      {badge.earned === false && size >= 40 && (
        <span className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full border border-border bg-surface text-text-muted">
          <IconLock size={10} />
        </span>
      )}
    </span>
  );
}

// Medal and name side by side: "reader level" and "writer level" beside a name.
export function BadgePills({ badges, size = 24, className = '' }) {
  const list = topBadges(badges);
  if (list.length === 0) return null;

  return (
    <span className={`inline-flex flex-wrap items-center gap-1.5 ${className}`}>
      {list.map(badge => (
        <span
          key={badge.id}
          title={badge.gloss}
          className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-surface py-1 pl-1 pr-3 font-display text-sm text-accent shadow-sm"
        >
          <BadgeMedal badge={badge} size={size} />
          <span lang="bn">{badge.name}</span>
        </span>
      ))}
    </span>
  );
}
