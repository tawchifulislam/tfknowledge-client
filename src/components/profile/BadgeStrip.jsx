import BadgeMedal from './BadgeMedal';

// All badges in one calm grid, with a single line about the next goal.
export default function BadgeStrip({ badges, nextReader }) {
  return (
    <div>
      <ul className="grid grid-cols-3 gap-x-3 gap-y-5 sm:grid-cols-6">
        {badges.map(badge => (
          <li key={badge.id} className="flex flex-col items-center text-center">
            <BadgeMedal badge={badge} size={60} />
            <p
              lang="bn"
              className={`mt-2 font-display text-base leading-tight ${
                badge.earned ? 'text-text' : 'text-text-muted'
              }`}
            >
              {badge.name}
            </p>
            <p className="text-[0.7rem] text-text-muted">
              {badge.earned
                ? badge.kind === 'reader'
                  ? `${badge.min} read`
                  : `${badge.min} published`
                : `${badge.remaining} to go`}
            </p>
          </li>
        ))}
      </ul>

      {nextReader && (
        <p className="mt-6 rounded-2xl bg-accent-soft px-4 py-3 text-sm text-text-muted">
          Read <span className="font-medium text-text">{nextReader.remaining} more</span>{' '}
          to earn <span lang="bn" className="font-medium text-accent">{nextReader.name}</span>.
        </p>
      )}
    </div>
  );
}
