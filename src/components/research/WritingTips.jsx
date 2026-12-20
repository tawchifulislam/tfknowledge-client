import {
  IconIdea,
  IconScroll,
  IconBooks,
  IconCompass,
  IconHeart,
} from '@/components/shared/icons';

const TIPS = [
  {
    icon: IconIdea,
    lead: 'Start with a question.',
    text: 'One sentence on what you wanted to find out gives the whole piece a spine.',
  },
  {
    icon: IconScroll,
    lead: 'Show your sources.',
    text: 'Name the books, records or people you drew from. Mark original records as primary.',
  },
  {
    icon: IconBooks,
    lead: 'Keep facts and opinion apart.',
    text: 'Say what the record shows, then say what you make of it.',
  },
  {
    icon: IconCompass,
    lead: 'Give time and place.',
    text: 'When and where did this happen? Readers will thank you.',
  },
  {
    icon: IconHeart,
    lead: 'Be generous to other views.',
    text: 'Strong work answers the best argument against it.',
  },
];

// Friendly guidance, never a gate. On a phone it folds away behind one tap.
export default function WritingTips({ collapsible = false }) {
  const body = (
    <>
      <ul className="space-y-3.5">
        {TIPS.map(({ icon: Icon, lead, text }) => (
          <li key={lead} className="flex gap-3">
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface text-accent">
              <Icon size={18} />
            </span>
            <p className="text-sm text-text-muted">
              <span className="font-medium text-text">{lead} </span>
              {text}
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs text-text-muted">
        These are suggestions, not rules. The editor reads every article and is happy
        to help you polish it.
      </p>
    </>
  );

  if (collapsible) {
    return (
      <details className="group rounded-3xl bg-accent-soft p-4">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
          <span className="flex items-center gap-2.5 text-sm font-medium text-text">
            <IconIdea size={22} className="text-accent" />
            Tips for a strong article
          </span>
          <span className="text-xs text-text-muted group-open:hidden">Show</span>
          <span className="hidden text-xs text-text-muted group-open:inline">Hide</span>
        </summary>
        <div className="mt-4">{body}</div>
      </details>
    );
  }

  return (
    <div className="rounded-3xl bg-accent-soft p-5">
      <h2 className="mb-4 flex items-center gap-2.5 font-display text-xl text-text">
        <IconIdea size={24} className="text-accent" />
        A few friendly tips
      </h2>
      {body}
    </div>
  );
}
