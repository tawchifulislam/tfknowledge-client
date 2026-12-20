import {
  IconHourglass,
  IconWarning,
  IconSeal,
  IconEdit,
} from '@/components/shared/icons';

export const RESEARCH_STATUS = {
  draft: {
    label: 'Draft',
    className: 'bg-surface-2 text-text-muted',
    icon: IconEdit,
  },
  pending: {
    label: 'In review',
    className: 'bg-accent-soft text-accent',
    icon: IconHourglass,
  },
  changes_requested: {
    label: 'Changes requested',
    className: 'bg-destructive/12 text-destructive',
    icon: IconWarning,
  },
  published: {
    label: 'Published',
    className: 'bg-accent/15 text-accent',
    icon: IconSeal,
  },
};

export default function StatusChip({ status }) {
  const meta = RESEARCH_STATUS[status] || RESEARCH_STATUS.draft;
  const Icon = meta.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${meta.className}`}
    >
      <Icon size={14} />
      {meta.label}
    </span>
  );
}
