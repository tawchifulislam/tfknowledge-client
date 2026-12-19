import BadgeMedal from './BadgeMedal';

const GROUPS = [
  { kind: 'reader', title: 'Reading' },
  { kind: 'writer', title: 'Writing' },
];

function Progress({ badge }) {
  if (badge.earned) {
    return <p className="mt-1 text-xs font-medium text-accent">Earned</p>;
  }
  const unit = badge.kind === 'reader' ? 'more to read' : 'more to publish';
  return (
    <div className="mt-2">
      <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
        <div
          className="h-full rounded-full bg-gold transition-[width] duration-700"
          style={{ width: `${Math.round(badge.progress * 100)}%` }}
        />
      </div>
      <p className="mt-1 text-xs text-text-muted">
        {badge.remaining} {unit}
      </p>
    </div>
  );
}

// badges: the full list from the server. onlyEarned: for public profiles.
export default function BadgeGrid({ badges, onlyEarned = false }) {
  const list = onlyEarned ? badges.filter(b => b.earned) : badges;
  if (list.length === 0) return null;

  return (
    <div className="space-y-6">
      {GROUPS.map(group => {
        const items = list.filter(b => b.kind === group.kind);
        if (items.length === 0) return null;
        return (
          <div key={group.kind}>
            {!onlyEarned && (
              <h3 className="mb-3 text-xs font-medium uppercase tracking-[0.14em] text-text-muted">
                {group.title}
              </h3>
            )}
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {items.map(badge => (
                <li
                  key={badge.id}
                  className="depth-1 flex items-center gap-4 rounded-2xl border border-border bg-surface p-3.5"
                >
                  <BadgeMedal badge={badge} size={64} />
                  <div className="min-w-0 flex-1">
                    <p lang="bn" className="font-display text-xl leading-tight text-text">
                      {badge.name}
                    </p>
                    <p className="text-xs text-text-muted">{badge.gloss}</p>
                    {!onlyEarned && <Progress badge={badge} />}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
