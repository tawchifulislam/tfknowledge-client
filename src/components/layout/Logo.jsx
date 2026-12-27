import Link from 'next/link';

// Two copies of the same mark: the light page uses the dark head, the dark
// page uses the light head. CSS shows the right one, so there is no flash.
export default function Logo({ showText = true }) {
  return (
    <Link href="/" className="flex items-center gap-2" aria-label="Thirsty for Knowledge, home">
      <img
        src="/images/tfk-mark-light.svg"
        alt=""
        width={32}
        height={32}
        fetchPriority="high"
        className="mark-light h-8 w-8"
      />
      <img
        src="/images/tfk-mark-dark.svg"
        alt=""
        width={32}
        height={32}
        className="mark-dark h-8 w-8"
      />
      {showText && (
        <span className="font-display leading-none text-text">
          <span className="block text-[0.65rem] text-text-muted sm:text-xs">Thirsty for</span>
          <span className="block text-base tracking-tight">Knowledge</span>
        </span>
      )}
    </Link>
  );
}
