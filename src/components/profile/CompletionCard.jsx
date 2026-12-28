import Link from 'next/link';

const LABELS = {
  fullName: 'Full name',
  photo: 'Profile photo',
  bio: 'Short bio',
  affiliation: 'Affiliation',
  major: 'Subject or major',
  interests: 'Areas of interest',
  currentlyResearching: 'Currently researching',
};

export default function CompletionCard({ completion, canSubmitResearch }) {
  const { percent, missing } = completion;

  return (
    <div className="depth-1 flex flex-col gap-4 rounded-3xl border border-border bg-surface p-5 sm:flex-row sm:items-center">
      <div className="flex items-center gap-4">
        <div className="completion-ring" style={{ '--p': percent }}>
          <span className="text-sm font-medium tabular-nums text-text">{percent}%</span>
        </div>
        <div className="sm:hidden">
          <p className="font-display text-xl text-text">Your profile</p>
        </div>
      </div>

      <div className="min-w-0 flex-1">
        <p className="hidden font-display text-xl text-text sm:block">Your profile</p>
        {missing.length === 0 ? (
          <p className="text-sm text-text-muted">
            Your profile is complete. It appears on every article you publish.
          </p>
        ) : (
          <>
            <p className="text-sm text-text-muted">
              {canSubmitResearch
                ? 'Optional, but nice to have: '
                : 'Save your full name and affiliation to start sending research. Also nice to have: '}
              {missing
                .filter(key => canSubmitResearch || !['fullName', 'affiliation'].includes(key))
                .map(key => LABELS[key])
                .join(', ')}.
            </p>
          </>
        )}
      </div>

      <Link href="/profile/edit" className="btn btn-primary btn-sm shrink-0">
        {missing.length === 0 ? 'Edit profile' : canSubmitResearch ? 'Add more' : 'Complete profile'}
      </Link>
    </div>
  );
}
