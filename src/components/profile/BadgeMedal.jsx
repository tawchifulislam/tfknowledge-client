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

// An embossed medal. Locked badges are grey with a small lock.
export default function BadgeMedal({ badge, size = 76 }) {
  const Icon = ICONS[badge.icon] || IconCompass;

  return (
    <span
      className="medal"
      data-tone={badge.tone}
      data-earned={badge.earned}
      style={{ '--s': `${size}px` }}
    >
      <Icon size={Math.round(size * 0.46)} weight="duotone" />
      {!badge.earned && (
        <span className="absolute -bottom-0.5 -right-0.5 flex h-6 w-6 items-center justify-center rounded-full border border-border bg-surface text-text-muted">
          <IconLock size={12} />
        </span>
      )}
    </span>
  );
}
